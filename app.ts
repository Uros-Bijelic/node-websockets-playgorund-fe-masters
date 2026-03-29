import express from 'express';
import http from 'node:http';
import WebSocket, { WebSocketServer } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url); // get the resolved path to the file
const __dirname = path.dirname(__filename); // get the name of the directory

interface WebSocketServerExtended extends WebSocketServer {
    broadcast: (data: string) => void;
}

const app = express();
const server = http.createServer();

app.use(express.static('public')); 

app.get("/", (req, res) => {
 res.sendFile('index.html', {root: __dirname});
});

server.on('request', app);

server.listen(3000, () => {
    console.log('server running on  port 3000')
})

/** WEBSOCKETS */

const wss = new WebSocketServer({ server }) as WebSocketServerExtended;

wss.on('connection', (ws) => {
    const numClients = wss.clients.size;

    console.log('Clients connected', numClients);


    if (ws.readyState === WebSocket.OPEN){ 
        ws.send('Welcome to my server')
    }

    ws.on('close', () => {
        wss.broadcast(`Current visitors: ${numClients}`);
    });


});

wss.broadcast = function broadcast(data) {
    wss.clients.forEach((client) => {
        client.send(data);
    });
}