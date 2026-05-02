
import "dotenv/config";

import express, { Request, Response } from "express";

import { prisma } from "./db/db.js";

const app = express();
const PORT = process.env.PORT || 3000;

// getthe states
app.get("/states", async (req: Request, res: Response) => {
  try {
    const { search = "", stateCode } = req.query;

    let whereCondition: any = {};

    // ✅ Filter by stateCode
    if (stateCode) {
      whereCondition = {
        stateCode: String(stateCode),
      };
    }

    // ✅ Search filter
    else if (search) {
      const searchValue = String(search);

      whereCondition = {
        OR: [
          {
            stateName: {
              contains: searchValue,
            },
          },
          {
            stateCode: {
              startsWith: searchValue,
            },
          },
        ],
      };
    }

    const states = await prisma.state.findMany({
      where: whereCondition,
      orderBy: {
        stateName: "asc",
      },
    });

    res.json({
      success: true,
      data: states,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch states",
    });
  }
});
app.get("/states/:stateName/cities", async (req: Request, res: Response) => {
  try {
    const { stateName } = req.params;
    const { search = "" } = req.query;

    // 🔥 Step 1: Find state
    const state = await prisma.state.findFirst({
      where: {
        stateName: {
          contains: String(stateName), // ✅ flexible match
        },
      },
    });

    if (!state) {
      return res.status(404).json({
        success: false,
        message: "State not found",
      });
    }

    // 🔥 Step 2: Get cities
    const whereCondition: any = {
      stateCode: state.stateCode,
    };

    if (search) {
      whereCondition.cityName = {
        contains: String(search),
      };
    }

    const cities = await prisma.city.findMany({
      where: whereCondition,
      orderBy: {
        cityName: "asc",
      },
    });

    res.json({
      success: true,
      state: {
        stateCode: state.stateCode,
        stateName: state.stateName,
      },
      data: cities,
    });
  } catch (error) {
    console.error("❌ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch cities",
      error: error instanceof Error ? error.message : error,
    });
  }
});

app.get("/", (req: Request, res: Response) => {
  res.send("Welcome to the City API!");
}); 


// Start server
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
