const Message = require('../models/Message');

// @desc Send message
const sendMessage = async (req, res) => {
  try {
    const { carId, receiverId, message } = req.body;
    const msg = await Message.create({
      car: carId, sender: req.user._id, receiver: receiverId, message
    });
    const populated = await msg.populate([
      { path: 'sender', select: 'name avatar' },
      { path: 'car', select: 'title make model' }
    ]);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get my conversations
const getMyConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('car', 'title make model images')
      .sort({ createdAt: -1 });

    // Group by car + partner
    const conversations = {};
    messages.forEach(msg => {
      const partner = msg.sender._id.toString() === req.user._id.toString() ? msg.receiver : msg.sender;
      const key = `${msg.car._id}-${partner._id}`;
      if (!conversations[key]) conversations[key] = { car: msg.car, partner, messages: [], unread: 0 };
      conversations[key].messages.push(msg);
      if (!msg.isRead && msg.receiver._id.toString() === req.user._id.toString()) conversations[key].unread++;
    });

    res.json(Object.values(conversations));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get messages for a car between two users
const getCarMessages = async (req, res) => {
  try {
    const { carId, userId } = req.params;
    const messages = await Message.find({
      car: carId,
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id }
      ]
    })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { car: carId, sender: userId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMessage, getMyConversations, getCarMessages };
