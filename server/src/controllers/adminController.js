const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");

// =========================
// ADMIN DASHBOARD
// =========================
const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] =
      await Promise.all([
        prisma.user.count(),
        prisma.store.count(),
        prisma.rating.count(),
      ]);

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load dashboard",
    });
  }
};

// =========================
// GET USERS
// =========================
const getUsers = async (req, res) => {
  try {
    const {
      name = "",
      email = "",
      address = "",
      role,
      sortBy = "name",
      order = "asc",
    } = req.query;

    const allowedSortFields = [
      "name",
      "email",
      "address",
      "role",
      "createdAt",
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : "name";

    const safeOrder = order === "desc" ? "desc" : "asc";

    const users = await prisma.user.findMany({
      where: {
        name: {
          contains: name,
          mode: "insensitive",
        },
        email: {
          contains: email,
          mode: "insensitive",
        },
        address: {
          contains: address,
          mode: "insensitive",
        },
        ...(role ? { role } : {}),
      },
      orderBy: {
        [safeSortBy]: safeOrder,
      },
      include: {
        store: {
          include: {
            ratings: true,
          },
        },
      },
    });

    const formattedUsers = users.map((user) => {
      let averageRating = null;

      if (user.store && user.store.ratings.length > 0) {
        const total = user.store.ratings.reduce(
          (sum, rating) => sum + rating.rating,
          0
        );

        averageRating = Number(
          (total / user.store.ratings.length).toFixed(1)
        );
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        rating: averageRating,
        createdAt: user.createdAt,
      };
    });

    res.json(formattedUsers);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load users",
    });
  }
};

// =========================
// GET USER DETAILS
// =========================
const getUserById = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        store: {
          include: {
            ratings: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let rating = null;

    if (user.store && user.store.ratings.length > 0) {
      const total = user.store.ratings.reduce(
        (sum, item) => sum + item.rating,
        0
      );

      rating = Number(
        (total / user.store.ratings.length).toFixed(1)
      );
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      rating,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load user",
    });
  }
};

// =========================
// ADD USER
// =========================
const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      address,
      role = "USER",
    } = req.body;

    if (!name || !email || !password || !address) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({
        message: "Name must be between 20 and 60 characters",
      });
    }

    if (address.length > 400) {
      return res.status(400).json({
        message: "Address cannot exceed 400 characters",
      });
    }

    if (!["USER", "ADMIN", "STORE_OWNER"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be 8-16 characters with uppercase and special character",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role,
      },
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create user",
    });
  }
};

// =========================
// GET STORES
// =========================
const getStores = async (req, res) => {
  try {
    const {
      name = "",
      email = "",
      address = "",
      sortBy = "name",
      order = "asc",
    } = req.query;

    const allowedSortFields = [
      "name",
      "email",
      "address",
      "createdAt",
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : "name";

    const safeOrder = order === "desc" ? "desc" : "asc";

    const stores = await prisma.store.findMany({
      where: {
        name: {
          contains: name,
          mode: "insensitive",
        },
        email: {
          contains: email,
          mode: "insensitive",
        },
        address: {
          contains: address,
          mode: "insensitive",
        },
      },
      orderBy: {
        [safeSortBy]: safeOrder,
      },
      include: {
        ratings: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    const formattedStores = stores.map((store) => {
      let averageRating = 0;

      if (store.ratings.length > 0) {
        const total = store.ratings.reduce(
          (sum, item) => sum + item.rating,
          0
        );

        averageRating = Number(
          (total / store.ratings.length).toFixed(1)
        );
      }

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        rating: averageRating,
        owner: store.owner,
      };
    });

    res.json(formattedStores);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load stores",
    });
  }
};

// =========================
// ADD STORE
// =========================
const createStore = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      ownerId,
    } = req.body;

    if (!name || !email || !address || !ownerId) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (address.length > 400) {
      return res.status(400).json({
        message: "Address cannot exceed 400 characters",
      });
    }

    const owner = await prisma.user.findUnique({
      where: {
        id: Number(ownerId),
      },
    });

    if (!owner) {
      return res.status(404).json({
        message: "Store owner not found",
      });
    }

    if (owner.role !== "STORE_OWNER") {
      return res.status(400).json({
        message: "Selected user is not a store owner",
      });
    }

    const existingStore = await prisma.store.findUnique({
      where: {
        ownerId: Number(ownerId),
      },
    });

    if (existingStore) {
      return res.status(409).json({
        message: "This store owner already has a store",
      });
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: Number(ownerId),
      },
    });

    res.status(201).json({
      message: "Store created successfully",
      store,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create store",
    });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
};