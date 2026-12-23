/* istanbul ignore file */
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { BPM_BASE_URL_SOCKET_IO } from "../apiManager/endpoints/config";
import UserService from "./UserService";
import { WEBSOCKET_ENCRYPT_KEY } from "../constants/socketIOConstants";
import AES from "crypto-js/aes";
import { MULTITENANCY_ENABLED } from "../constants/constants";

let tenantData = localStorage.getItem("tenantData");
let tenantKey = '';
if(tenantData){
  tenantData = JSON.parse(tenantData);
  tenantKey = tenantData["key"];
}

let stompClient = null;
let reconnectTimeOut = null;

const connect = (reloadCallback) => {
  const accessToken = AES.encrypt(
    UserService.getToken(),
    WEBSOCKET_ENCRYPT_KEY
  ).toString();
  const socketUrl = `${BPM_BASE_URL_SOCKET_IO}?accesstoken=${accessToken}`;
  const client = new Client({
    webSocketFactory: () => new SockJS(socketUrl),
    debug: () => {},
    reconnectDelay: 0,
    onConnect: () => {
      client.subscribe("/topic/task-event", (output) => {
        const taskUpdate = JSON.parse(output.body);

        /* taskUpdate format
         {id:"taskId", eventName:"complete/update/create"}
         On Complete/ create the pagination can change so Would need a refresh
         For update can assume with current filter only if the same list has the
         taskId available of the updated one then only Refresh.
         (Would fail in filter/Search on the Same params)
        */

        if (MULTITENANCY_ENABLED && tenantKey !== taskUpdate.tenantId) {
          return;
        }

        const forceReload = taskUpdate.eventName === "complete";
        const isUpdateEvent = taskUpdate.eventName === "update";
        reloadCallback(taskUpdate.id, forceReload, isUpdateEvent);
      });
    },
    onWebSocketClose: (event) => scheduleReconnect(client, reloadCallback, event),
    onWebSocketError: (event) => scheduleReconnect(client, reloadCallback, event),
    onStompError: (frame) => scheduleReconnect(client, reloadCallback, frame),
  });

  stompClient = client;
  client.activate();
};

const scheduleReconnect = (client, reloadCallback, error) => {
  console.log(error);
  if (client !== stompClient || !window.location.pathname.includes("task")) {
    return;
  }

  clearTimeout(reconnectTimeOut);
  reconnectTimeOut = setTimeout(() => {
    if (client !== stompClient) {
      return;
    }

    stompClient = null;
    client.deactivate();
    connect(reloadCallback);
  }, 5000);
};

const isConnected = () => {
  return stompClient?.connected || null;
};

const disconnect = () => {
  clearTimeout(reconnectTimeOut);
  const client = stompClient;
  stompClient = null;
  client?.deactivate();
};

const SocketIOService = {
  connect,
  disconnect,
  isConnected,
};

export default SocketIOService;
