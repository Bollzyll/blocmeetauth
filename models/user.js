const mongoose = require('mongoose');
const { isEmail } = require('validator');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: function () {
        return this.provider === 'local';
      },
      minlength: [3, 'Full name must be at least 3 characters'],
    },

    email: {
      type: String,
      required: [true, 'Please enter an email'],
      unique: true,
      lowercase: true,
      validate: [isEmail, 'Please enter a valid email'],
    },

    password: {
      type: String,
      required: function () {
        return this.provider === 'local';
      },
      minlength: [7, 'Minimum password length is 7 characters'],
    },

    confirmPassword: {
      type: String,
      required: function () {
        return this.provider === 'local';
      },
      validate: {
        validator: function (val) {
          // Only validate if provider is local
          if (this.provider !== 'local') return true;
          return val === this.password;
        },
        message: 'Passwords do not match',
      },
    },

    provider: {
      type: String,
      enum: ['local', 'google', 'apple'],
      default: 'local',
    },

    googleId: String,
    appleId: String,

    avatar: String,
  },
  { timestamps: true }
);

// Hash password ONLY for local auth
userSchema.pre('save', async function () {
  if (this.provider !== 'local') return;

  const salt = await bcrypt.genSalt();
  this.password = await bcrypt.hash(this.password, salt);
  this.confirmPassword = undefined; // remove confirmPassword after hashing
});

// Static login method (local only)
userSchema.statics.login = async function (email, password) {
  const user = await this.findOne({ email, provider: 'local' });
  if (!user) throw Error('incorrect email');

  const auth = await bcrypt.compare(password, user.password);
  if (!auth) throw Error('incorrect password');

  return user;
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
