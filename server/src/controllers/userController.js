const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");

// GET ALL STORES FOR NORMAL USER
const getStores = async (req, res) => {
  try {
    const {
      name = "",
      address = "",
      sortBy = "name",
      order = "asc",
    } = req.query;

    const allowedSortFields = [
      "name",
      "address",
      "email",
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
      },
    });

    const formattedStores = stores.map((store) => {
      const totalRatings = store.ratings.length;

      const averageRating =
        totalRatings > 0
          ? Number(
              (
                store.ratings.reduce(
                  (sum, item) => sum + item.rating,
                  0
                ) / totalRatings
              ).toFixed(1)
            )
          : 0;

      const userRating = store.ratings.find(
        (rating) => rating.userId === req.user.userId
      );

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        overallRating: averageRating,
        userRating: userRating ? userRating.rating : null,
        ratingId: userRating ? userRating.id : null,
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

// SUBMIT RATING
const submitRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || rating === undefined) {
      return res.status(400).json({
        message: "Store ID and rating are required",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const store = await prisma.store.findUnique({
      where: {
        id: Number(storeId),
      },
    });

    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: req.user.userId,
          storeId: Number(storeId),
        },
      },
    });

    if (existingRating) {
      return res.status(409).json({
        message:
          "You have already rated this store. Use modify rating instead.",
      });
    }

    const newRating = await prisma.rating.create({
      data: {
        rating: numericRating,
        userId: req.user.userId,
        storeId: Number(storeId),
      },
    });

    res.status(201).json({
      message: "Rating submitted successfully",
      rating: newRating,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to submit rating",
    });
  }
};

// MODIFY RATING
const updateRating = async (req, res) => {
  try {
    const ratingId = Number(req.params.id);
    const { rating } = req.body;

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        id: ratingId,
      },
    });

    if (!existingRating) {
      return res.status(404).json({
        message: "Rating not found",
      });
    }

    if (existingRating.userId !== req.user.userId) {
      return res.status(403).json({
        message: "You can only modify your own rating",
      });
    }

    const updatedRating = await prisma.rating.update({
      where: {
        id: ratingId,
      },
      data: {
        rating: numericRating,
      },
    });

    res.json({
      message: "Rating updated successfully",
      rating: updatedRating,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update rating",
    });
  }
};

// CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current and new password are required",
      });
    }

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be 8-16 characters with uppercase and special character",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
    });

    const validPassword = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    await prisma.user.update({
      where: {
        id: req.user.userId,
      },
      data: {
        password: hashedPassword,
      },
    });

    res.json({
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update password",
    });
  }
};

module.exports = {
  getStores,
  submitRating,
  updateRating,
  changePassword,
};