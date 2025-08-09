// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Cambia 'COM3' o '/dev/ttyUSB0' por el puerto de tu Arduino
const port = new SerialPort({
  path: 'COM3',
  baudRate: 9600
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

// Servir la carpeta public
app.use(express.static('public'));

// Recibir datos del Arduino y enviarlos al cliente
parser.on('data', (data) => {
  // Eliminar espacios y saltos de línea
  const limpio = data.trim();

  // Convertir a número
  const valor = parseInt(limpio, 10);

  if (!isNaN(valor)) {
    console.log('Dato recibido:', valor); // Se ve correcto en Node.js
    io.emit('sonido', valor); // Enviar al front como número
  } else {
    console.log('Dato inválido recibido:', JSON.stringify(data));
  }
});


io.on('connection', (socket) => {
  console.log('Cliente conectado');
});

// Escuchar en IPv6
const HOST = '::';
const PORT = 3000;
server.listen(PORT, HOST, () => {
  console.log(`Servidor disponible en http://[::1]:${PORT}`);
});
