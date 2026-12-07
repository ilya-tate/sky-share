import { openPopup } from "./popup.js";

// Mirrors the response models in main.py
export type ClientId = string;
export type PingStatus = "ALIVE" | "DEAD" | "SEND" | "RECEIVE" | "REJECTED";

interface Location {
  latitude: number;
  longitude: number;
}

interface Client {
  id: ClientId;
  location: Location | null;
  last_ping_time: number;
}

interface ClientList {
  clients: Client[];
}

interface PingResponse {
  status: PingStatus;
}

const req = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const res = await fetch(endpoint, options);
  if (!res.ok) {
    throw new Error(`Req to ${endpoint} failed, ${res.status}`);
  }
  return res.json() as Promise<T>;
};

export const api = {
  registerUser: (): Promise<ClientId> => req<ClientId>("/register"),

  getUserIds: async (): Promise<ClientId[]> => {
    const res = await req<ClientList>("/all-clients");
    return res.clients.map((client) => client.id);
  },

  sendPing: async (clientId: ClientId): Promise<PingStatus> => {
    const param = new URLSearchParams({ clientId });
    const res = await req<PingResponse>(`/ping?${param}`);

    return res.status;
  },

  trySendFile: (senderId: ClientId, receiverId: ClientId): void => {
    const params = new URLSearchParams({ senderId, receiverId });

    const filePicker = document.createElement("input");
    filePicker.type = "file";

    filePicker.onchange = async () => {
      const file = filePicker.files?.[0]; // One file only
      if (!file) return; // File manager closed

      try {
        const clientExists = await req<boolean>(
          `/client-exists?${new URLSearchParams({ clientId: receiverId })}`,
        );

        if (!clientExists) {
          openPopup("File send failed", "User does not exist");
          return;
        }

        await req<null>(`/try-send?${params}`);
        openPopup(
          "File sent",
          `Waiting for ${receiverId} to accept ${file.name}`,
        );
      } catch {
        openPopup("File send failed", `Could not reach ${receiverId}`);
      } finally {
        filePicker.remove();
      }
    };

    filePicker.click(); // Open file picker
  },
};
