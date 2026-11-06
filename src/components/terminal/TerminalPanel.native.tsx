import { useState } from "react";
import { Card, Label, Muted, Button } from "../ui";
import { hasTerminalNativeModule } from "../../lib/terminal/sdk.native";
import { useT } from "../../lib/i18n";
import type { TerminalPanelProps } from "./types";
let terminalOpen=false;
export function TerminalPanel(props: TerminalPanelProps) {
  const t=useT();const [open,setOpen]=useState(false);
  let checkout = null;
  if (open && hasTerminalNativeModule()) {
    // Delay loading Stripe: importing its provider crashes old clients without the bridge.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Ready = require("./TerminalReady").TerminalReady as typeof import("./TerminalReady").TerminalReady;
    checkout = <Ready {...props} onClose={()=>setOpen(false)} release={()=>{terminalOpen=false;}}/>;
  }
  return <><Card><Label>{t("Tap to Pay")}</Label><Muted>{t("Accept contactless credit and debit cards on this phone.")}</Muted>
    {props.collectionComplete?<Muted>{t("No payment is due.")}</Muted>:!hasTerminalNativeModule()?<Muted>{t("Update this app to use Tap to Pay.")}</Muted>:<Button label={t("Tap to Pay")} disabled={props.disabled || open} onPress={()=>{if(props.isCurrent()&&!terminalOpen){terminalOpen=true;setOpen(true);}}}/>}
  </Card>{checkout}</>;
}
