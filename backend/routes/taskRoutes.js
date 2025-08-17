const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');



/**
 * GET /api/tasks
 * Query:
 *  - q: text search (eChallanNumber, location, cameraName, vehicleNumber)
 *  - type: speeding|red_light|signal_jump|lane_violation
 *  - status: issued|paid|contested|cancelled
 *  - page, limit, sort
 */
router.get('/', protect, async (req, res) => {
  try {
    const { q, type, status, page = 1, limit = 50, sort = '-createdAt' } = req.query;

    const filter = { userId: req.user._id };
    if (type) filter.type = type;
    if (status) filter.status = status;

    if (q && q.trim()) {
      const rx = new RegExp(q.trim(), 'i');
      filter.$or = [
        { eChallanNumber: rx },
        { location: rx },
        { cameraName: rx },
        { vehicleNumber: rx },
      ];
    }

    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const skip = (safePage - 1) * safeLimit;

    const items = await Task.find(filter).sort(sort).skip(skip).limit(safeLimit).lean();

    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

/**
 * POST /api/tasks
 * Body: {
 *   type, location, timestamp?, speedObserved?, speedLimit?,
 *   cameraName?, vehicleNumber?, status?
 * }
 */
router.post('/', protect, async (req, res) => {
  try {
    const {
      type,
      location,
      timestamp,
      speedObserved,
      speedLimit,
      cameraName,
      vehicleNumber,
      status,
    } = req.body;

    if (!type || !location) {
      return res.status(400).json({ message: 'type and location are required' });
    }

    let ts;
    if (timestamp) {
      const d = new Date(timestamp);
      if (Number.isNaN(d.getTime())) return res.status(400).json({ message: 'Invalid timestamp' });
      ts = d;
    }

    const doc = await Task.create({
      userId: req.user._id,
      type,
      location,
      timestamp: ts || undefined,
      speedObserved: speedObserved !== undefined ? Number(speedObserved) : undefined,
      speedLimit: speedLimit !== undefined ? Number(speedLimit) : undefined,
      cameraName,
      vehicleNumber,
      status: status || 'issued',
    });

    return res.status(201).json(doc);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

/**
 * PUT /api/tasks/:id
 * Allows updates to status and fields
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const task = await Task.findOne({ _id: id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: 'Challan not found' });

    const fields = [
      'type',
      'location',
      'cameraName',
      'vehicleNumber',
      'status',
      'speedObserved',
      'speedLimit',
      'timestamp',
    ];

    for (const f of fields) {
      if (req.body[f] !== undefined) {
        if (f === 'timestamp') {
          if (req.body[f]) {
            const d = new Date(req.body[f]);
            if (Number.isNaN(d.getTime()))
              return res.status(400).json({ message: 'Invalid timestamp' });
            task[f] = d;
          } else {
            task[f] = undefined;
          }
        } else if (f === 'speedObserved' || f === 'speedLimit') {
          task[f] = req.body[f] !== '' ? Number(req.body[f]) : undefined;
        } else {
          task[f] = req.body[f];
        }
      }
    }

    const updated = await task.save();
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

/**
 * DELETE /api/tasks/:id
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const deleted = await Task.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Challan not found' });

    return res.json({ message: 'Challan deleted' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

module.exports = router;
