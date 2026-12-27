const express = require('express');
const validate = require('../middleware/validate');
const EventsModel = require('../models/events.model');
const controller = require('../controllers/events.controller');

const router = express.Router();

function methodNotAllowed(allowHeader) {
  return (req, res) => {
    res.set('Allow', allowHeader);
    res.status(405).json({
      error: {
        status: 405,
        message: 'Method not allowed'
      }
    });
  };
}

router
  .route('/')
  .get(controller.listEvents)
  .post(validate(EventsModel.validateCreate), controller.createEvent)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(controller.getEventById)
  .put(validate(EventsModel.validateCreate), controller.replaceEvent)
  .patch(validate(EventsModel.validatePatch), controller.patchEvent)
  .delete(controller.deleteEvent)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;