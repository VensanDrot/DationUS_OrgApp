import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(path, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      URL,
      ArrayBuffer,
      require: (key) => {
        if (key.endsWith("/SheetPresence")) return { SheetPresence: "SheetPresence", SheetPresenceContext: {} };
        if (!(key in deps)) throw Error(key);
        return deps[key];
      },
    },
  );
  return exports;
}
const model = load("src/lib/imageUpload.ts");
const gif = load("src/lib/staticGif.ts");
const target = { entity_type: "USER", entity_id: "user-a", purpose: "avatar" };
const metadata = {
  mime_type: "image/png",
  file_size: 10,
  file_name: "test.png",
};
function io(overrides = {}) {
  const calls = [];
  return {
    calls,
    assertAccess: () => {},
    request: async (body) => {
      calls.push(["request", body]);
      return {
        uploadUrl: "https://storage.example/image?signature=secret",
        fileId: "file-a",
        key: "user/avatar/file-a.png",
      };
    },
    put: async (...args) => calls.push(["put", ...args]),
    confirm: async (body) => calls.push(["confirm", body]),
    ...overrides,
  };
}
test("invalid image formats, empty and oversized files are rejected before requesting storage", () => {
  for (const file_size of [0, -1, NaN, 1.2, 5242881])
    assert.throws(() => model.imageUpload(target, { ...metadata, file_size }));
  for (const mime_type of ["image/svg+xml", "image/heic", "text/plain", ""])
    assert.throws(() => model.imageUpload(target, { ...metadata, mime_type }));
  assert.doesNotThrow(() =>
    model.imageUpload(target, { ...metadata, file_size: 5242880 }),
  );
});
test("lost confirmation reuses file identity and never repeats upload or reports success early", async () => {
  const transport = io();
  let attempts = 0;
  transport.confirm = async (body) => {
    transport.calls.push(["confirm", body]);
    if (++attempts === 1) throw Error("lost response");
  };
  const op = model.imageUpload(target, metadata);
  await assert.rejects(op.run(transport));
  assert.equal(op.confirmationPending, true);
  assert.equal(op.confirmed, false);
  await op.run(transport);
  await op.run(transport);
  assert.equal(op.confirmed, true);
  assert.equal(transport.calls.filter((c) => c[0] === "request").length, 1);
  assert.equal(transport.calls.filter((c) => c[0] === "put").length, 1);
  const confirms = transport.calls.filter((c) => c[0] === "confirm");
  assert.equal(JSON.stringify(confirms[0]), JSON.stringify(confirms[1]));
});
test("lost storage response retries the same key; confirm cannot run before successful PUT", async () => {
  const transport = io();
  let puts = 0;
  transport.put = async (url) => {
    transport.calls.push(["put", url]);
    if (++puts === 1) throw Error("lost");
  };
  const op = model.imageUpload(target, metadata);
  await assert.rejects(op.run(transport));
  assert.equal(op.confirmationPending, false);
  assert.equal(
    transport.calls.some((c) => c[0] === "confirm"),
    false,
  );
  await op.run(transport);
  assert.equal(transport.calls.filter((c) => c[0] === "request").length, 1);
  assert.equal(
    transport.calls.filter((c) => c[0] === "put")[0][1],
    transport.calls.filter((c) => c[0] === "put")[1][1],
  );
});
test("changed account/workspace stops upload or confirmation at each asynchronous boundary", async () => {
  for (const boundary of [1, 2, 3]) {
    const transport = io();
    let checks = 0;
    transport.assertAccess = () => {
      if (++checks === boundary) throw Error("access changed");
    };
    const op = model.imageUpload(target, metadata);
    await assert.rejects(op.run(transport));
    assert.equal(
      transport.calls.some((c) => c[0] === "confirm"),
      false,
    );
    if (boundary < 3)
      assert.equal(
        transport.calls.some((c) => c[0] === "put"),
        false,
      );
  }
});
test("signed URLs must be HTTPS without embedded credentials", async () => {
  for (const uploadUrl of [
    "http://storage.example/image",
    "file:///secret",
    "https://user:pass@storage.example/image",
  ]) {
    const transport = io({
      request: async () => ({ uploadUrl, fileId: "f", key: "k" }),
    });
    await assert.rejects(model.imageUpload(target, metadata).run(transport));
    assert.equal(transport.calls.length, 0);
  }
});
test("double submission is refused while the first request is outstanding", async () => {
  let release;
  const transport = io({
    request: () =>
      new Promise((resolve) => {
        release = resolve;
      }),
  });
  const op = model.imageUpload(target, metadata);
  const first = op.run(transport);
  await assert.rejects(op.run(transport), /progress/);
  await new Promise((resolve) => setImmediate(resolve));
  release({ uploadUrl: "https://storage.example/x", fileId: "f", key: "k" });
  await first;
  assert.equal(transport.calls.filter((c) => c[0] === "confirm").length, 1);
});
test("upload metadata is frozen at selection rather than changing during retries", async () => {
  const m = { ...metadata },
    t = { ...target },
    op = model.imageUpload(t, m),
    transport = io();
  m.file_size = 500;
  t.entity_id = "other-user";
  await op.run(transport);
  assert.equal(transport.calls[0][1].entity_id, "user-a");
  assert.equal(transport.calls[0][1].file_size, 10);
});
test("picker cancellation has no file or network side effects", async () => {
  const picker = load("src/lib/pickImage.ts", {
    "expo-image-picker": {
      UIImagePickerPreferredAssetRepresentationMode: {
        Compatible: "compatible",
      },
      launchImageLibraryAsync: async () => ({ canceled: true, assets: null }),
    },
    "expo-file-system": {
      File: class {
        constructor() {
          throw Error("unexpected read");
        }
      },
    },
    "react-native": { Platform: { OS: "web" } },
    "./imageUpload": model,
    "./staticGif": gif,
  });
  assert.equal(await picker.pickImage(), null);
});
test("picker verifies actual bytes and refuses changed/truncated images", async () => {
  const picker = load("src/lib/pickImage.ts", {
    "expo-image-picker": {
      UIImagePickerPreferredAssetRepresentationMode: {
        Compatible: "compatible",
      },
      launchImageLibraryAsync: async () => ({
        canceled: false,
        assets: [
          {
            uri: "blob:preview",
            mimeType: "image/png",
            fileName: "photo.png",
            file: {
              type: "image/png",
              size: 10,
              arrayBuffer: async () => new ArrayBuffer(5),
            },
          },
        ],
      }),
    },
    "expo-file-system": {},
    "react-native": { Platform: { OS: "web" } },
    "./imageUpload": model,
    "./staticGif": gif,
  });
  await assert.rejects(picker.pickImage(), /read this image/);
});
const jsx = (type, props) => ({ type, props });
const nodes = (n) =>
  !n || typeof n !== "object"
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [n, ...nodes(n.props?.children)];
function componentFixture({
  lostConfirm = false,
  lostDelete = false,
  blocked = false,
  galleryLimit = false,
  validateRead,
} = {}) {
  let cursor = 0,
    confirms = 0,
    refreshes = 0;
  const hooks = [],
    writes = [],
    storageCalls = [];
  const state = {
    mode: "management",
    organization: { id: "org-a", branch_scope: blocked ? ["branch-a"] : null },
  };
  const session = { user: { id: "user-a" } };
  const { EntityImage } = load("src/components/EntityImage.tsx", {
    react: {
      useState(init) {
        const i = cursor++;
        if (!(i in hooks)) hooks[i] = init;
        return [hooks[i], (v) => (hooks[i] = v)];
      },
      useRef(init) {
        const i = cursor++;
        hooks[i] ??= { current: init };
        return hooks[i];
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { Image: "Image", View: "View" },
    axios: {
      create: (config) => ({
        put: async (...args) => storageCalls.push({ config, args }),
      }),
    },
    "lucide-react-native": { ImagePlus: "Icon" },
    "./ui": { Button: "Button", Card: "Card", Label: "Label", Muted: "Muted" },
    "./Sheet": { Sheet: "Sheet" },
    "../lib/session": {
      useSession: Object.assign((fn) => fn(session), {
        getState: () => session,
      }),
      errorText: (_, f) => f,
      api: {
        post: async (url, body) => {
          writes.push({ url, body });
          if (url === "/upload/request")
            return {
              data: {
                uploadUrl: "https://storage.example/test",
                fileId: "f",
                key: "k",
              },
            };
          if (galleryLimit)
            throw {
              response: { status: 409, data: { error: "Photo limit reached" } },
            };
          if (lostConfirm && ++confirms === 1) throw Error("lost");
          return { data: {} };
        },
        delete: async (url) => {
          writes.push({ url });
          if (lostDelete) throw Error("lost");
        },
      },
    },
    "../lib/organizations": {
      useOrganization: { getState: () => state },
      permits: (o) => o.branch_scope === null,
    },
    "../lib/imageUpload": model,
    "../lib/pickImage": {
      pickImage: async () => ({
        uri: "file:///sample.png",
        bytes: new ArrayBuffer(10),
        metadata,
      }),
    },
    "../hooks/useUnsavedChanges": { useUnsavedChanges: () => {} },
    "../lib/i18n": { useT: () => (s) => s },
    "../design/theme": { useTheme: () => ({ colors: {} }) },
  });
  const render = () => {
    cursor = 0;
    return EntityImage({
      target: galleryLimit
        ? { entity_type: "SERVICE", entity_id: "service-a", purpose: "gallery" }
        : { entity_type: "ORG", entity_id: "org-a", purpose: "logo" },
      authorize: async () => {},
      validateRead,
      imageUrl: "https://images.example/current.png",
      refresh: async () => {
        refreshes++;
      },
    });
  };
  const press = (label) => {
    const n = nodes(render()).find(
      (n) => n.type === "Button" && n.props.label === label,
    );
    assert.ok(n, label);
    n.props.onPress();
  };
  return {
    render,
    press,
    writes,
    storageCalls,
    state,
    session,
    get refreshes() {
      return refreshes;
    },
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
test("native control keeps lost confirmation retryable and storage receives no API credentials", async () => {
  const f = componentFixture({ lostConfirm: true });
  f.press("Choose another image");
  await settle();
  f.press("Save image");
  f.press("Save image");
  await settle();
  assert.equal(f.refreshes, 0);
  assert.ok(
    nodes(f.render()).some((n) => n.props?.label === "Retry confirmation"),
  );
  assert.equal(
    nodes(f.render()).some((n) => n.props?.label === "Remove image"),
    false,
  );
  const recoveryHint = nodes(f.render()).find(
    (n) => n.type === "Muted" && typeof n.props.children === "string" &&
      n.props.children.startsWith("The upload could not be confirmed."),
  );
  assert.equal(recoveryHint.props.style.maxWidth, "100%");
  assert.equal(recoveryHint.props.style.flexShrink, 1);
  const call = f.storageCalls[0];
  assert.equal(call.config.withCredentials, false);
  assert.deepEqual(Object.keys(call.args[2].headers), ["Content-Type"]);
  f.press("Retry confirmation");
  await settle();
  assert.equal(f.refreshes, 1);
  assert.equal(f.storageCalls.length, 1);
  assert.equal(f.writes.filter((w) => w.url === "/upload/request").length, 1);
});
test("uncertain image removal offers refresh, not a second DELETE or false saved message", async () => {
  const f = componentFixture({ lostDelete: true });
  f.press("Remove image");
  f.press("Remove");
  await settle();
  assert.equal(f.writes.length, 1);
  assert.ok(nodes(f.render()).some((n) => n.props?.label === "Refresh"));
  f.press("Refresh");
  await settle();
  assert.equal(f.writes.length, 1);
  assert.ok(
    nodes(f.render()).some((n) => n.props?.children === "Image refreshed."),
  );
});
test("branch-limited members cannot request a logo upload even from an old mounted control", async () => {
  const f = componentFixture({ blocked: true });
  f.press("Choose another image");
  await settle();
  assert.equal(f.writes.length, 0);
  assert.equal(
    nodes(f.render()).some((n) => n.props?.label === "Save image"),
    false,
  );
});
function nativePickerFixture({
  os = "ios",
  mime = "image/heic",
  name = "IMG_0001.HEIC",
  sourceSize = 6 * 1024 * 1024,
  outputSize = 200000,
  width = 4032,
  height = 3024,
  fail = false,
  sourceBytes,
} = {}) {
  const calls = [];
  let pickerOptions;
  const output = new ArrayBuffer(outputSize);
  const picker = load("src/lib/pickImage.ts", {
    "expo-image-picker": {
      UIImagePickerPreferredAssetRepresentationMode: {
        Compatible: "compatible",
      },
      launchImageLibraryAsync: async (options) => {
        pickerOptions = options;
        return {
          canceled: false,
          assets: [
            {
              uri: "file:///original",
              fileName: name,
              mimeType: mime,
              width,
              height,
            },
          ],
        };
      },
    },
    "expo-file-system": {
      File: class {
        constructor(uri) {
          this.uri = uri;
          this.type = mime;
          this.size = uri === "file:///converted.jpg" ? outputSize : sourceSize;
        }
        async arrayBuffer() {
          calls.push(["read", this.uri]);
          return this.uri === "file:///converted.jpg"
            ? output
            : sourceBytes || new ArrayBuffer(sourceSize);
        }
      },
    },
    "react-native": { Platform: { OS: os } },
    "./imageUpload": model,
    "./staticGif": gif,
    "expo-image-manipulator": {
      SaveFormat: { JPEG: "jpeg" },
      ImageManipulator: {
        manipulate: (uri) => {
          calls.push(["convert", uri]);
          return {
            resize: (options) => calls.push(["resize", options]),
            renderAsync: async () => {
              if (fail) throw Error("decoder unavailable");
              return {
                saveAsync: async (options) => {
                  calls.push(["save", options]);
                  return { uri: "file:///converted.jpg" };
                },
                release: () => calls.push(["release-image"]),
              };
            },
            release: () => calls.push(["release-context"]),
          };
        },
      },
    },
  });
  return {
    picker,
    calls,
    output,
    get options() {
      return pickerOptions;
    },
  };
}
for (const os of ["ios", "android"])
  test(`${os} HEIC selection uses converted JPEG bytes, metadata and preview`, async () => {
    const f = nativePickerFixture({ os });
    const result = await f.picker.pickImage();
    assert.equal(f.options.preferredAssetRepresentationMode, "compatible");
    assert.equal(f.options.allowsEditing, false);
    assert.equal(result.uri, "file:///converted.jpg");
    assert.equal(result.bytes, f.output);
    assert.equal(result.metadata.mime_type, "image/jpeg");
    assert.equal(result.metadata.file_name, "IMG_0001.jpg");
    assert.equal(result.metadata.file_size, 200000);
    assert.equal(f.calls.filter((c) => c[0] === "read").length, 1);
    assert.equal(
      f.calls.find((c) => c[0] === "read")[1],
      "file:///converted.jpg",
    );
    assert.equal(f.calls.find((c) => c[0] === "resize")[1].width, 2048);
    assert.equal(f.calls.find((c) => c[0] === "save")[1].format, "jpeg");
    assert.ok(f.calls.some((c) => c[0] === "release-image"));
    assert.ok(f.calls.some((c) => c[0] === "release-context"));
  });
test("missing HEIC MIME falls back to the selected filename", async () => {
  const f = nativePickerFixture({ mime: "", name: "Photo.heif" });
  assert.equal((await f.picker.pickImage()).metadata.mime_type, "image/jpeg");
});
test("converted output still obeys the 5 MB upload limit before its bytes are read", async () => {
  const f = nativePickerFixture({ outputSize: 5242881 });
  await assert.rejects(f.picker.pickImage(), /5 MB/);
  assert.equal(
    f.calls.some((c) => c[0] === "read"),
    false,
  );
});
test("native conversion has source byte and pixel bounds before decoding", async () => {
  for (const config of [
    { sourceSize: 33554433 },
    { width: 20000, height: 10000 },
    { width: NaN },
    { height: 0 },
  ]) {
    const f = nativePickerFixture(config);
    await assert.rejects(f.picker.pickImage(), /too large/);
    assert.equal(f.calls.length, 0);
  }
});
test("unsupported device decoder gives actionable feedback and releases the conversion context", async () => {
  const f = nativePickerFixture({ fail: true });
  await assert.rejects(f.picker.pickImage(), /Choose a JPEG or PNG/);
  assert.ok(f.calls.some((c) => c[0] === "release-context"));
  assert.equal(
    f.calls.some((c) => c[0] === "read"),
    false,
  );
});
test("PNG transparency and already-compatible JPEG/WebP bytes are not recompressed", async () => {
  for (const mime of ["image/png", "image/webp", "image/jpeg"]) {
    const f = nativePickerFixture({ mime, sourceSize: 100 });
    const image = await f.picker.pickImage();
    assert.equal(image.uri, "file:///original");
    assert.equal(image.metadata.mime_type, mime);
    assert.equal(
      f.calls.some((c) => c[0] === "convert"),
      false,
    );
  }
});
test("oversized compatible JPEG camera photos use the bounded native resize path", async () => {
  const f = nativePickerFixture({
    mime: "image/jpeg",
    name: "photo.jpg",
    width: 3024,
    height: 4032,
  });
  const image = await f.picker.pickImage();
  assert.equal(image.metadata.file_size, 200000);
  assert.equal(f.calls.find((c) => c[0] === "resize")[1].height, 2048);
});

test("asynchronous access revocation stops upload before the next network stage", async () => {
  let checks = 0;
  const transport = io({
    assertAccess: async () => {
      await settle();
      if (++checks === 2) throw Error("revoked");
    },
  });
  await assert.rejects(
    model
      .imageUpload(
        { entity_type: "SERVICE", entity_id: "service-a", purpose: "gallery" },
        metadata,
      )
      .run(transport),
    /revoked/,
  );
  assert.equal(transport.calls.length, 1);
  assert.equal(transport.calls[0][0], "request");
});

test("a known full-gallery rejection offers read recovery instead of endless confirmation retries", async () => {
  const f = componentFixture({ galleryLimit: true });
  f.press("Choose another image");
  await settle();
  f.press("Save image");
  await settle();
  assert.equal(
    nodes(f.render()).some((n) => n.props?.label === "Retry confirmation"),
    false,
  );
  f.press("Refresh");
  await settle();
  assert.equal(f.refreshes, 1);
  assert.equal(f.writes.filter((w) => w.url === "/upload/confirm").length, 1);
  assert.ok(
    nodes(f.render()).some((n) => n.props?.children === "Image refreshed."),
  );
});

const gifHeader = [
  71, 73, 70, 56, 57, 97, 1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
];
const gifFrame = [0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
for (const os of ["ios", "android", "web"]) {
  test(`${os} picker rejects animated GIF before an upload can be created`, async () => {
    const sourceBytes = new Uint8Array([
      ...gifHeader,
      ...gifFrame,
      ...gifFrame,
      0x3b,
    ]).buffer;
    if (os === "web") {
      const picker = load("src/lib/pickImage.ts", {
        "expo-image-picker": {
          UIImagePickerPreferredAssetRepresentationMode: {
            Compatible: "compatible",
          },
          launchImageLibraryAsync: async () => ({
            canceled: false,
            assets: [
              {
                uri: "blob:gif",
                mimeType: "image/gif",
                fileName: "animation.gif",
                file: {
                  type: "image/gif",
                  size: sourceBytes.byteLength,
                  arrayBuffer: async () => sourceBytes,
                },
              },
            ],
          }),
        },
        "expo-file-system": {},
        "react-native": { Platform: { OS: "web" } },
        "./imageUpload": model,
        "./staticGif": gif,
      });
      await assert.rejects(picker.pickImage(), /Animated GIFs/);
    } else {
      const f = nativePickerFixture({
        os,
        mime: "image/gif",
        sourceSize: sourceBytes.byteLength,
        sourceBytes,
      });
      await assert.rejects(f.picker.pickImage(), /Animated GIFs/);
      assert.equal(
        f.calls.some((c) => c[0] === "convert"),
        false,
      );
    }
  });
}
test("static GIF selection keeps the original bytes without conversion", async () => {
  const sourceBytes = new Uint8Array([...gifHeader, ...gifFrame, 0x3b]).buffer;
  const f = nativePickerFixture({
    mime: "image/gif",
    sourceSize: sourceBytes.byteLength,
    sourceBytes,
  });
  assert.equal((await f.picker.pickImage()).bytes, sourceBytes);
  assert.equal(
    f.calls.some((c) => c[0] === "convert"),
    false,
  );
});


test('parent settings read failure prevents media mutation after a selected preview',async()=>{
 let blocked=false;const f=componentFixture({validateRead:()=>{if(blocked)throw Error('Access denied');}});
 f.press('Choose another image');await settle();blocked=true;f.press('Save image');await settle();
 assert.equal(f.writes.length,0);assert.equal(f.storageCalls.length,0);
});
