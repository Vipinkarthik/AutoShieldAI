let ioRef = null;

const setSocketServer = (io) => {
  ioRef = io;
};

const emitGlobalEvent = (event, payload) => {
  if (ioRef) ioRef.emit(event, payload);
};

const emitUserEvent = (userId, event, payload) => {
  if (ioRef) ioRef.to(`user:${userId}`).emit(event, payload);
};

module.exports = {
  setSocketServer,
  emitGlobalEvent,
  emitUserEvent
};
