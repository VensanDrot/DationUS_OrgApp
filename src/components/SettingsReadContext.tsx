import { createContext, useContext } from "react";
import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import type { OrgSettings } from "../types/org.types";
export type SettingsReadState = {
  blocked: boolean;
  assertCurrent: () => void;
  acceptBaseline: (value: OrgSettings) => void;
};
export const SettingsReadContext = createContext<SettingsReadState | null>(null);
export const useSettingsRead = () => useContext(SettingsReadContext);
/** A request must still belong to the screen/read scope that initiated it. */
export function useSettingsMutation<TData = unknown, TVariables = void>(options: UseMutationOptions<TData, Error, TVariables>) {
  const read = useSettingsRead();
  const mutation = useMutation<TData, Error, TVariables>({
    ...options,
    mutationFn: async (variables, context) => {
      read?.assertCurrent();
      if (!options.mutationFn) throw new Error("Unable to save. Try again.");
      const result = await options.mutationFn(variables, context);
      read?.assertCurrent();
      return result;
    },
  });
  return { ...mutation, isLocked: mutation.isPending || Boolean(read?.blocked) };
}
