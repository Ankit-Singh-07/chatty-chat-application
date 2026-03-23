import User from "../models/user.model.js";

export const getContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "contacts",
        select: "fullName email profilePic contacts",
      })
      .select("contacts");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const mutualContacts =
      user.contacts
        ?.filter((contact) =>
          contact.contacts?.some((id) => id.toString() === req.user._id.toString())
        )
        .map((contact) => ({
          _id: contact._id,
          fullName: contact.fullName,
          email: contact.email,
          profilePic: contact.profilePic,
        })) || [];

    res.status(200).json(mutualContacts);
  } catch (error) {
    console.error("Error in getContacts:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const addContact = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "Valid email is required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const loggedInUserId = req.user._id;

    const [currentUser, contactUser] = await Promise.all([
      User.findById(loggedInUserId).select("contacts"),
      User.findOne({ email: normalizedEmail }).select("_id fullName email profilePic"),
    ]);

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!contactUser) {
      return res.status(404).json({ message: "No user found with that email" });
    }

    if (contactUser._id.equals(loggedInUserId)) {
      return res.status(400).json({ message: "You cannot add yourself" });
    }

    currentUser.contacts = currentUser.contacts || [];

    const alreadyAdded = currentUser.contacts.some((id) => id.equals(contactUser._id));
    if (alreadyAdded) {
      return res.status(400).json({ message: "Contact already added" });
    }

    currentUser.contacts.push(contactUser._id);

    await currentUser.save();

    res.status(201).json({
      _id: contactUser._id,
      fullName: contactUser.fullName,
      email: contactUser.email,
      profilePic: contactUser.profilePic,
      message: "Contact request sent. They must add you back to connect.",
    });
  } catch (error) {
    console.error("Error in addContact:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

