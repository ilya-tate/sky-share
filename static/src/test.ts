// Loaded as a classic (non-module) script by test.html, so it can't import
// from api.ts. Keep it free of import/export statements.

interface TestClient {
  id: string;
}

function getElement<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`#${id} not found or not a ${type.name}`);
  }
  return element;
}

// CLIENT LIST STUFF

let clients: TestClient[] = [];

const addClientBtn = getElement("add-client", HTMLButtonElement);
const pingClientsBtn = getElement("ping-clients", HTMLButtonElement);
const autoPingBtn = getElement("auto-ping", HTMLButtonElement);
const clientListDiv = getElement("client-list", HTMLDivElement);

async function pingClient(id: string): Promise<unknown> {
  const resp = await fetch(`/ping?clientId=${id}`);
  return resp.json();
}

async function updateClientListInternal(): Promise<void> {
  const resp = await fetch("/all-clients");
  const json: { clients: TestClient[] } = await resp.json();
  clients = json.clients;
}

function updateClientListUi(): void {
  clientListDiv.replaceChildren();

  for (const client of clients) {
    const clientDiv = document.createElement("div");
    const clientId = document.createElement("p");

    clientId.textContent = client.id;

    clientDiv.appendChild(clientId);
    clientListDiv.appendChild(clientDiv);
  }
}

async function pingAllClients(): Promise<void> {
  for (const client of clients) {
    const pingResp = await pingClient(client.id);
    console.log(pingResp);
  }
}

addClientBtn.addEventListener("click", () => {
  fetch("/register");
});

pingClientsBtn.addEventListener("click", () => {
  pingAllClients();
});

let intervalId: ReturnType<typeof setInterval> | null = null;
autoPingBtn.addEventListener("click", () => {
  if (autoPingBtn.getAttribute("aria-pressed") === "true") {
    autoPingBtn.setAttribute("aria-pressed", "false");
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  } else {
    autoPingBtn.setAttribute("aria-pressed", "true");
    intervalId = setInterval(() => {
      pingAllClients();
    }, 1000);
  }
});

setInterval(updateClientListInternal, 1000);
setInterval(updateClientListUi, 1000);

// SENDING STUFF

const senderIdInput = getElement("sender-id", HTMLInputElement);
const receiverIdInput = getElement("receiver-id", HTMLInputElement);
const sendFileBtn = getElement("send-file-button", HTMLButtonElement);

sendFileBtn.addEventListener("click", () => {
  const senderId = senderIdInput.value;
  const receiverId = receiverIdInput.value;

  fetch(`/try-send?senderId=${senderId}&receiverId=${receiverId}`);

  senderIdInput.value = "";
  receiverIdInput.value = "";
});
