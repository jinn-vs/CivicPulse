/**
 * FILE:    civic_pulse/server/src/controllers/initiativeController.js
 * MODULE:  Initiatives
 * OWNER:   Member 3
 * PURPOSE: Create, list, search, filter, edit, close initiatives
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const Membership = require('../models/Membership');
const { asString, escapeRegex } = require('../utils/queryHelpers');

// Checks the request body for create (isUpdate = false) and edit (isUpdate = true).
// On edit, only the fields that were sent are checked and changed.
function parseInitiativeInput(body, isUpdate) {
  const data = body || {};
  const errors = {};
  const values = {};

  // On create every required field must be present. On edit only the sent ones.
  function shouldCheck(field) {
    return !isUpdate || data[field] !== undefined;
  }

  if (shouldCheck('title')) {
    const title = asString(data.title);
    if (title.length < 5 || title.length > 100) {
      errors.title = 'Title must be between 5 and 100 characters';
    } else {
      values.title = title;
    }
  }

  if (shouldCheck('description')) {
    const description = asString(data.description);
    if (description.length < 20 || description.length > 2000) {
      errors.description = 'Description must be between 20 and 2000 characters';
    } else {
      values.description = description;
    }
  }

  if (shouldCheck('category')) {
    if (!Initiative.CATEGORIES.includes(data.category)) {
      errors.category = 'Choose a valid category';
    } else {
      values.category = data.category;
    }
  }

  if (shouldCheck('city')) {
    const city = asString(data.city);
    if (city.length < 2 || city.length > 60) {
      errors.city = 'City or area must be between 2 and 60 characters';
    } else {
      values.city = city;
    }
  }

  if (data.coverImage !== undefined) {
    const image = asString(data.coverImage);
    if (image.length > 500 || (image !== '' && !/^https?:\/\//.test(image))) {
      errors.coverImage = 'Cover image must be an http(s) link';
    } else {
      values.coverImage = image;
    }
  }

  if (data.joinMode !== undefined) {
    if (!['open', 'approval'].includes(data.joinMode)) {
      errors.joinMode = 'Join mode must be open or approval';
    } else {
      values.joinMode = data.joinMode;
    }
  }

  // Status can only be changed while editing. A new initiative always starts as "planned".
    if (isUpdate && data.status !== undefined) {
    if (!Initiative.STATUSES.includes(data.status)) {
      errors.status = 'Status must be planned, active, completed or cancelled';
    } else if (data.status === 'completed') {
      errors.status = 'Use the "mark as completed" option, it needs a short completion note';
    } else {
      values.status = data.status;
    }
  }

  if (data.targetDate !== undefined) {
    if (data.targetDate === null || data.targetDate === '') {
      values.targetDate = null;
    } else {
      const date = new Date(data.targetDate);
      if (Number.isNaN(date.getTime())) {
        errors.targetDate = 'Enter a valid date';
      } else {
        values.targetDate = date;
      }
    }
  }

  if (data.location !== undefined && data.location !== null) {
    const lat = Number(data.location.lat);
    const lng = Number(data.location.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      errors.location = 'Location must have a valid latitude and longitude';
    } else {
      values.location = { lat: lat, lng: lng };
    }
  }

  if (data.resources !== undefined) {
    const input = data.resources;
    const resources = {};

    if (input === null || typeof input !== 'object' || Array.isArray(input)) {
      errors.resources = 'Resources must be an object';
    } else {
      if (input.volunteersNeeded !== undefined) {
        const count = Number(input.volunteersNeeded);
        if (!Number.isInteger(count) || count < 0 || count > 10000) {
          errors.volunteersNeeded = 'Volunteers needed must be a whole number from 0 to 10000';
        } else {
          resources.volunteersNeeded = count;
        }
      }

      if (input.estimatedBudget !== undefined) {
        const budget = Number(input.estimatedBudget);
        if (!Number.isFinite(budget) || budget < 0 || budget > 1000000000) {
          errors.estimatedBudget = 'Estimated budget must be a positive amount in PKR';
        } else {
          resources.estimatedBudget = budget;
        }
      }

      if (input.materials !== undefined) {
        const materials = asString(input.materials);
        if (materials.length > 500) {
          errors.materials = 'Materials must be at most 500 characters';
        } else {
          resources.materials = materials;
        }
      }

      if (input.skills !== undefined) {
        const skills = input.skills;
        const skillsAreValid =
          Array.isArray(skills) &&
          skills.length <= 10 &&
          skills.every(function (skill) {
            return typeof skill === 'string' && skill.trim().length > 0 && skill.trim().length <= 30;
          });
        if (!skillsAreValid) {
          errors.skills = 'Skills must be a list of up to 10 items, each up to 30 characters';
        } else {
          resources.skills = skills.map(function (skill) {
            return skill.trim();
          });
        }
      }

      values.resources = resources;
    }
  }

  return { errors: errors, values: values, isValid: Object.keys(errors).length === 0 };
}

// POST /api/initiatives  (needs login)
async function createInitiative(req, res, next) {
  try {
    const result = parseInitiativeInput(req.body, false);

    if (!result.isValid) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: result.errors });
    }

    // The organizer comes from the login token, never from the request body.
    const initiative = await Initiative.create({
      ...result.values,
      organizer: req.user._id,
      memberCount: 1,
    });

    // The creator becomes the first (approved) member with the organizer role.
    await Membership.create({
      initiative: initiative._id,
      user: req.user._id,
      role: 'organizer',
      status: 'approved',
    });

    res.status(201).json({ initiative: initiative });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives?q=&category=&city=&status=&sort=&page=&limit=  (public)
async function listInitiatives(req, res, next) {
  try {
    const query = req.query;
    const filter = { isHidden: false };
    const errors = {};

    const q = asString(query.q);
    if (q) {
      const safeText = escapeRegex(q.slice(0, 60));
      filter.$or = [
        { title: { $regex: safeText, $options: 'i' } },
        { description: { $regex: safeText, $options: 'i' } },
      ];
    }

    const category = asString(query.category);
    if (category) {
      if (!Initiative.CATEGORIES.includes(category)) {
        errors.category = 'Unknown category';
      } else {
        filter.category = category;
      }
    }

    const status = asString(query.status);
    if (status) {
      if (!Initiative.STATUSES.includes(status)) {
        errors.status = 'Unknown status';
      } else {
        filter.status = status;
      }
    }

    const city = asString(query.city);
    if (city) {
      filter.city = { $regex: escapeRegex(city.slice(0, 60)), $options: 'i' };
    }

    const sortName = asString(query.sort) || 'newest';
    if (!['newest', 'active'].includes(sortName)) {
      errors.sort = 'Sort must be newest or active';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Invalid search options', errors: errors });
    }

    const sort = sortName === 'active' ? { memberCount: -1, createdAt: -1 } : { createdAt: -1 };

    // Pagination: page 1 is the first page. Limit is kept between 1 and 24.
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 9, 1), 24);

    const total = await Initiative.countDocuments(filter);
    const initiatives = await Initiative.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('organizer', 'name city'); // only public fields of the organizer

    res.json({
      initiatives: initiatives,
      page: page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      total: total,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/mine  (needs login)
// The "My Initiatives" page: ones I organize, and ones I have joined.
async function getMyInitiatives(req, res, next) {
  try {
    const organized = await Initiative.find({ organizer: req.user._id }).sort({ createdAt: -1 });

    const memberships = await Membership.find({
      user: req.user._id,
      status: 'approved',
      role: 'volunteer',
    }).select('initiative');

    const joinedIds = memberships.map(function (m) {
      return m.initiative;
    });
    const joined = await Initiative.find({ _id: { $in: joinedIds }, isHidden: false }).sort({ createdAt: -1 });

    res.json({ organized: organized, joined: joined });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/similar?title=&category=&city=  (public)
// Simple text matching, not AI. The user decides if they still want to create a new one.
async function findSimilar(req, res, next) {
  try {
    const title = asString(req.query.title);
    const category = asString(req.query.category);
    const city = asString(req.query.city);

    if (title.length < 3) {
      return res.json({ initiatives: [] });
    }

    // Use up to 5 words (3+ letters) from the title
    const words = title
      .toLowerCase()
      .split(/\s+/)
      .filter(function (word) {
        return word.length >= 3;
      })
      .slice(0, 5)
      .map(escapeRegex);

    if (words.length === 0) {
      return res.json({ initiatives: [] });
    }

    const filter = {
      isHidden: false,
      status: { $in: ['planned', 'active'] },
      title: new RegExp(words.join('|'), 'i'),
    };

    if (Initiative.CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (city) {
      filter.city = { $regex: escapeRegex(city.slice(0, 60)), $options: 'i' };
    }

    const initiatives = await Initiative.find(filter)
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title category city status memberCount');

    res.json({ initiatives: initiatives });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/:id  (guests allowed)
async function getInitiative(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id).populate('organizer', 'name city profilePicture');
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    const viewer = req.user; // undefined for guests
    const isOrganizer = Boolean(viewer) && initiative.organizer._id.equals(viewer._id);
    const isAdmin = Boolean(viewer) && viewer.role === 'admin';

    // Hidden initiatives are visible only to the organizer and admins.
    if (initiative.isHidden && !isOrganizer && !isAdmin) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    // Tell the frontend what the viewer's own relationship to this initiative is.
    let myMembership = null;
    if (viewer) {
      const membership = await Membership.findOne({ initiative: initiative._id, user: viewer._id });
      if (membership) {
        myMembership = { role: membership.role, status: membership.status };
      }
    }

    res.json({ initiative: initiative, isOrganizer: isOrganizer, myMembership: myMembership });
  } catch (error) {
    next(error);
  }
}

// PUT /api/initiatives/:id  (organizer only)
async function updateInitiative(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    // Ownership check on the server. Hiding the button in React is not security.
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can edit this initiative' });
    }
    if (initiative.isHidden) {
      return res.status(403).json({ message: 'This initiative has been hidden by a moderator' });
    }

    const result = parseInitiativeInput(req.body, true);
    if (!result.isValid) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: result.errors });
    }

    const values = result.values;
    const resources = values.resources;
    delete values.resources;

    initiative.set(values);
    if (resources) {
      Object.keys(resources).forEach(function (key) {
        initiative.set('resources.' + key, resources[key]);
      });
    }
    await initiative.save();

    res.json({ initiative: initiative });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createInitiative,
  listInitiatives,
  getMyInitiatives,
  findSimilar,
  getInitiative,
  updateInitiative,
};
