const EventsModel = require('../models/events.model');

function getInfo(req, res) {
  res.status(200).json({
    fullName: 'Alizhan Rashid',
    group: 'SE-2535',
    studentIdLastDigit: 5,
    variant: 5,
    resource: 'events',
    endpoints: [
      'GET /',
      'GET /api/events',
      'GET /api/events/:id',
      'POST /api/events',
      'PUT /api/events/:id',
      'PATCH /api/events/:id',
      'DELETE /api/events/:id'
    ]
  });
}

async function listEvents(req, res, next) {
  try {
    const events = await EventsModel.findAll({ city: req.query.city });
    res.status(200).json({ count: events.length, data: events });
  } catch (err) {
    next(err);
  }
}

async function getEventById(req, res, next) {
  try {
    const event = await EventsModel.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        error: { status: 404, message: 'Event not found' }
      });
    }
    return res.status(200).json({ data: event });
  } catch (err) {
    next(err);
  }
}

async function createEvent(req, res, next) {
  try {
    const created = await EventsModel.create(req.body);
    res
      .status(201)
      .set('Location', `/api/events/${created.id}`)
      .json({ data: created });
  } catch (err) {
    next(err);
  }
}

async function replaceEvent(req, res, next) {
  try {
    const updated = await EventsModel.replaceById(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({
        error: { status: 404, message: 'Event not found' }
      });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function patchEvent(req, res, next) {
  try {
    const updated = await EventsModel.updateById(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({
        error: { status: 404, message: 'Event not found' }
      });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const deleted = await EventsModel.removeById(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        error: { status: 404, message: 'Event not found' }
      });
    }
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getInfo,
  listEvents,
  getEventById,
  createEvent,
  replaceEvent,
  patchEvent,
  deleteEvent
};