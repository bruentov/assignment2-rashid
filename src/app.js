const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const eventsController = require('./controllers/events.controller');
const eventsRoutes = require('./routes/events.routes');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.get('/', eventsController.getInfo);
app.use('/api/events', eventsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;