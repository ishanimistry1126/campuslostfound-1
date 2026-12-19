
const express = require("express");
const router = express.Router();

const Report = require("../models/Report");

// GET ALL REPORTS AND SEARCH REPORTS
router.get("/", async (req, res) => {
  try {
    const search = (req.query.name || "").trim();

    let query = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.name = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    const reports = await Report.find(query).sort({
      createdAt: -1,
    });

    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch reports.",
    });
  }
});

// CREATE NEW REPORT
router.post("/", async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      date,
      reportType,
    } = req.body;

    const errors = {};

    if (!name || !name.trim()) {
      errors.name = "Item name is required.";
    } else if (name.trim().length < 2) {
      errors.name = "Item name must contain at least 2 characters.";
    } else if (name.trim().length > 100) {
      errors.name = "Item name cannot exceed 100 characters.";
    }

    if (!description || !description.trim()) {
      errors.description = "Description is required.";
    } else if (description.trim().length < 10) {
      errors.description =
        "Description must contain at least 10 characters.";
    }

    if (!location || !location.trim()) {
      errors.location = "Location is required.";
    }

    if (!date) {
      errors.date = "Date is required.";
    } else {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        errors.date = "Please enter a valid date.";
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (parsedDate > today) {
          errors.date = "Date cannot be in the future.";
        }
      }
    }

    if (!["Lost", "Found"].includes(reportType)) {
      errors.reportType = "Please select Lost or Found.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please correct the required fields.",
        errors,
      });
    }

    const newReport = new Report({
      name: name.trim(),
      description: description.trim(),
      location: location.trim(),
      date,
      reportType,
    });

    await newReport.save();

    res.status(201).json({
      message: "Report submitted successfully!",
      report: newReport,
    });
  } catch (error) {
    console.error("Create report error:", error);

    res.status(500).json({
      message: "Server error. Unable to submit report.",
    });
  }
});

// DELETE REPORT
router.delete("/:id", async (req, res) => {
  try {
    const deletedReport = await Report.findByIdAndDelete(
      req.params.id
    );

    if (!deletedReport) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    res.status(200).json({
      message: "Report deleted successfully!",
    });
  } catch (error) {
    console.error("Delete report error:", error);

    res.status(500).json({
      message: "Unable to delete report.",
    });
  }
});

module.exports = router;
