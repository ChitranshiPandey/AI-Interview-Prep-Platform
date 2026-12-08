import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import User from '../models/User.js';
import { extractSkills } from '../utils/extractSkills.js';

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    const resumeText = result.text;

    const skills = extractSkills(resumeText);

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        resumeText,
        resumeSkills: skills,
      },
      { new: true }
    ).select('-password');

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      message: 'Resume uploaded and parsed successfully',
      skills,
      user,
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getResumeData = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('resumeSkills resumeText targetRole');
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};