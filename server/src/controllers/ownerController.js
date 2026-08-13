const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");

const getDashboard = async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: {
        ownerId: req.user.userId,
      },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!store) {
      return res.status(404).json({
        message: "No store found for this owner",
      });
    }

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

    const ratings = store.ratings.map((item) => ({
      id: item.id,
      userId: item.user.id,
      userName: item.user.name,
      userEmail: item.user.email,
      rating: item.rating,
      submittedAt: item.createdAt,
    }));

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating,
      totalRatings,
      ratings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load owner dashboard",
    });
  }
};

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
  getDashboard,
  changePassword,
};