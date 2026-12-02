"use client";

import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";

export type ModalType = {
  message: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  singleButton: boolean;
  action?: boolean;
  open: boolean;
};

export default function Modal({
  message,
  onCancel,
  onConfirm,
  singleButton,
  open,
}: ModalType) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-sm p-0 gap-0 bg-emerald-700 border-none rounded-xl">
        <AlertDialogDescription className="text-white text-center pt-5 px-5 pb-4">
          {message}
        </AlertDialogDescription>

        <AlertDialogFooter className="flex flex-row gap-0 sm:justify-around">
          {singleButton ? (
            <Button
              className="text-white p-2 w-full rounded-none hover:bg-black/20 border-t-2 border-white"
              onClick={onConfirm}
            >
              OK
            </Button>
          ) : (
            <>
              <Button
                className="rounded-none text-white p-2 w-1/2 hover:bg-black/20 border-t-2 border-white"
                onClick={onConfirm}
              >
                Yes
              </Button>

              <Button
                className="rounded-none text-white p-2 w-1/2 hover:bg-black/20 border-l-2 border-t-2 border-white"
                onClick={onCancel}
              >
                No
              </Button>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
