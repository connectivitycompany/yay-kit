"use client";

import { useEffect, useId, useSyncExternalStore, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  type AlertDialogContentProps,
} from "./alert-dialog";
import { Dialog } from "./dialog";

/**
 * Dialogs from code. Put <DialogHost /> once in your layout, then ask from anywhere
 * and wait for the answer. There's no open/closed state to keep.
 *
 *   if (await ask({ title: "Delete this invoice?", action: "Delete" })) remove();
 *
 *   const name = await openDialog<string>((close) => (
 *     <DialogContent>… <Button onClick={() => close("Nora")}>Save</Button></DialogContent>
 *   ));
 */

type Close<T> = (value?: T) => void;

export interface AskOptions {
  title: ReactNode;
  description?: ReactNode;
  /** The button that says yes. */
  action?: string;
  /** The button that says no. */
  cancel?: string;
  tone?: AlertDialogContentProps["tone"];
}

interface Entry {
  id: number;
  open: boolean;
  /** Only an answer closes it: no click outside. */
  alert: boolean;
  render: (close: Close<unknown>) => ReactNode;
  settle: (value?: unknown) => void;
}

const REMOVE_AFTER_CLOSE_MS = 400;
const none: Entry[] = [];
let entries: Entry[] = none;
let hosts: string[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const finish = (id: number, value?: unknown) => {
  const entry = entries.find((e) => e.id === id);
  if (!entry?.open) return;
  entries = entries.map((e) => (e.id === id ? { ...e, open: false } : e));
  emit();
  entry.settle(value);
  // let it fade out first
  setTimeout(() => {
    entries = entries.filter((e) => e.id !== id);
    emit();
  }, REMOVE_AFTER_CLOSE_MS);
};

const show = <T,>(render: (close: Close<T>) => ReactNode, alert: boolean) =>
  new Promise<T | undefined>((resolve, reject) => {
    if (!hosts.length) {
      reject(new Error("There's no <DialogHost /> on the page. Add it once, in your layout."));
      return;
    }
    entries = [...entries, { id: nextId++, open: true, alert, render: render as Entry["render"], settle: resolve as Entry["settle"] }];
    emit();
  });

/** Opens your own DialogContent or DrawerContent. You get what you pass to `close`, or undefined when it's dismissed. */
export const openDialog = <T = void,>(render: (close: Close<T>) => ReactNode) => show(render, false);

/** Asks a yes or no question. True only when the action was pressed. */
export const ask = async ({ title, description, action = "OK", cancel = "Cancel", tone = "warning" }: AskOptions) =>
  (await show<boolean>(
    (close) => (
      <AlertDialogContent tone={tone} {...(description ? {} : { "aria-describedby": undefined })}>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction onClick={() => close(true)}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    ),
    true,
  )) === true;

/** A component of its own, so hooks work inside `render`. */
const Body = ({ render, close }: { render: Entry["render"]; close: Close<unknown> }) => render(close);

/** Shows what `ask` and `openDialog` open. One is enough; a second one stays empty. */
export const DialogHost = () => {
  const me = useId();
  const mine = useSyncExternalStore(subscribe, () => (hosts[0] === me ? entries : none), () => none);
  useEffect(() => {
    hosts = [...hosts, me];
    emit();
    return () => {
      hosts = hosts.filter((h) => h !== me);
      if (!hosts.length) {
        // nobody is left to answer
        entries.forEach((e) => e.open && e.settle());
        entries = none;
      }
      emit();
    };
  }, [me]);
  return mine.map(({ id, open, alert, render }) => {
    const Root = alert ? AlertDialog : Dialog;
    return (
      <Root key={id} open={open} onOpenChange={(next) => !next && finish(id)}>
        <Body render={render} close={(value) => finish(id, value)} />
      </Root>
    );
  });
};
