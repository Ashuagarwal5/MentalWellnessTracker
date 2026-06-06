const { body, validationResult } = require('express-validator');

// Error check helper
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

const validateRegister = [
  body('fullName')
    .notEmpty()
    .withMessage('Full name is required')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please include a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/\d/)
    .withMessage('Password must contain at least one number')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter'),
  body('examType')
    .notEmpty()
    .withMessage('Exam type is required')
    .isIn([
      'NEET',
      'JEE',
      'CUET',
      'CAT',
      'GATE',
      'UPSC',
      'SSC',
      'Banking Exams',
      'Board Examinations',
      'University Entrance Exams',
      'Other',
    ])
    .withMessage('Invalid exam type'),
  validateResults,
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please include a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateResults,
];

const validateMood = [
  body('mood')
    .notEmpty()
    .withMessage('Mood is required')
    .isIn([
      'Happy',
      'Calm',
      'Neutral',
      'Sad',
      'Stressed',
      'Anxious',
      'Burned Out',
    ])
    .withMessage('Invalid mood value'),
  body('stressLevel')
    .isInt({ min: 1, max: 10 })
    .withMessage('Stress level must be an integer between 1 and 10'),
  body('energyLevel')
    .isInt({ min: 1, max: 10 })
    .withMessage('Energy level must be an integer between 1 and 10'),
  body('sleepHours')
    .isFloat({ min: 0, max: 24 })
    .withMessage('Sleep hours must be between 0 and 24'),
  body('studyHours')
    .isFloat({ min: 0, max: 24 })
    .withMessage('Study hours must be between 0 and 24'),
  body('waterIntake')
    .isFloat({ min: 0 })
    .withMessage('Water intake must be a non-negative number'),
  body('notes')
    .optional()
    .trim(),
  body('triggers')
    .optional()
    .isArray()
    .withMessage('Triggers must be an array of strings'),
  validateResults,
];

const validateJournal = [
  body('gratitude')
    .notEmpty()
    .withMessage('Gratitude response is required')
    .trim(),
  body('stressReason')
    .notEmpty()
    .withMessage('Stress feedback is required')
    .trim(),
  body('achievements')
    .notEmpty()
    .withMessage('Today reflection is required')
    .trim(),
  body('tomorrowGoal')
    .notEmpty()
    .withMessage('Tomorrow goals are required')
    .trim(),
  validateResults,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateMood,
  validateJournal,
};
