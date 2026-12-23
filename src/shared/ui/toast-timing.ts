const PLAIN_MS = 3500;
const WITH_UNDO_MS = 6000;
const LEAVE_MS = 240;

/* A toast with “Undo” lasts longer: the user needs time to change their mind */
export const toastLifetime = (hasUndo: boolean): number => (hasUndo ? WITH_UNDO_MS : PLAIN_MS);

export const toastLeaveTime = (motionOff: boolean): number => (motionOff ? 0 : LEAVE_MS);
