/* Der Weg einer Anfrage. Die ersten drei sind offen, die letzten beiden
   abgeschlossen. */
export const STATUS = [
  { id: "neu", name: "Neu", offen: true },
  { id: "kontakt", name: "In Kontakt", offen: true },
  { id: "angebot", name: "Angebot gesendet", offen: true },
  { id: "auftrag", name: "Auftrag", offen: false },
  { id: "absage", name: "Absage", offen: false },
] as const;

export type StatusId = (typeof STATUS)[number]["id"];

export const istStatus = (wert: string): wert is StatusId => STATUS.some((s) => s.id === wert);
export const statusName = (id: string) => STATUS.find((s) => s.id === id)?.name ?? id;
export const istOffen = (id: string) => STATUS.some((s) => s.id === id && s.offen);
