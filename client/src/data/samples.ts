import { firstLessons } from "./content";
import type { Course } from "../types/course.types";

function sample(
  _id: string,
  title: string,
  description: string,
  modules: [string, string, [string, string, string][]][],
): Course {
  return {
    _id,
    title,
    description,
    modules: modules.map(([name, reading, topics], i) => ({
      _id: String(i + 1),
      title: name,
      lessons: topics.map(([lesson, goal, keywords], j) => ({
        _id: `${i + 1}-${j + 1}`,
        title: lesson,
        objectives: [goal],
        content:
          i === 0 && j === 0
            ? firstLessons[_id]
            : [
                { type: "heading", text: "Practice" },
                {
                  type: "paragraph",
                  text:
                    goal +
                    " Use " +
                    reading +
                    " to find an example of " +
                    keywords.split(", ")[0] +
                    ". Explain it in your own words.",
                },
              ],
        keyTopics: keywords.split(", "),
        suggestedReadings: [reading],
      })),
    })),
  };
}

export const samples = [
  sample(
    "astronomy",
    "Exploring the night sky",
    "Learn to read star maps, find planets and plan your first night of stargazing.",
    [
      [
        "Finding your bearings",
        "OpenStax Astronomy 2e · Observing the Sky",
        [
          [
            "The celestial sphere",
            "Use altitude and azimuth to describe where a star appears.",
            "Horizon, Zenith, Coordinates",
          ],
          [
            "Reading a star chart",
            "Orient a chart for your location and time.",
            "Cardinal directions, Magnitude, Scale",
          ],
          [
            "Recognizing constellations",
            "Trace a familiar pattern to locate a neighboring star.",
            "Star hopping, Asterisms, Seasonal skies",
          ],
        ],
      ],
      [
        "The moving sky",
        "OpenStax Astronomy 2e · Earth, Moon, and Sky",
        [
          [
            "Earth’s rotation",
            "Predict how the sky changes over an evening.",
            "Rotation, Celestial poles",
          ],
          [
            "Phases of the Moon",
            "Sketch the geometry behind a crescent moon.",
            "Orbits, Sunlight, Lunar cycle",
          ],
          [
            "Spotting planets",
            "Distinguish a planet from nearby stars using a sky chart.",
            "Ecliptic, Apparent motion",
          ],
        ],
      ],
      [
        "Your first observing session",
        "OpenStax Astronomy 2e · Astronomical Instruments",
        [
          [
            "Choosing a site",
            "Compare locations for sky brightness and visibility.",
            "Light pollution, Seeing",
          ],
          [
            "Using binoculars",
            "Choose a field of view for a star cluster.",
            "Aperture, Magnification",
          ],
          [
            "A sky journal",
            "Record a repeatable observation with a sketch.",
            "Time, Position, Conditions",
          ],
        ],
      ],
    ],
  ),
  sample(
    "python",
    "Python fundamentals",
    "Write small programs, work with data and build a word counter.",
    [
      [
        "First programs",
        "The Python Tutorial · An Informal Introduction to Python",
        [
          [
            "Values and variables",
            "Store a calculation in a variable.",
            "Numbers, Assignment",
          ],
          [
            "Working with strings",
            "Format a greeting from two values.",
            "Strings, Interpolation",
          ],
          ["Lists", "Slice a collection of names.", "Indexing, Slices"],
        ],
      ],
      [
        "Program flow",
        "The Python Tutorial · More Control Flow Tools",
        [
          [
            "Decisions",
            "Choose a message based on user input.",
            "Booleans, Conditional logic",
          ],
          ["Loops", "Process every item in a list.", "Iteration, Range"],
          [
            "Functions",
            "Extract repeated logic into a reusable function.",
            "Arguments, Return values",
          ],
        ],
      ],
      [
        "Build a word counter",
        "The Python Tutorial · Data Structures",
        [
          [
            "Preparing text",
            "Normalize a sentence into words.",
            "Split, Lowercase",
          ],
          [
            "Counting words",
            "Count occurrences with a dictionary.",
            "Keys, Values",
          ],
          [
            "Checking results",
            "Check empty and repeated inputs.",
            "Assertions, Edge cases",
          ],
        ],
      ],
    ],
  ),
  sample(
    "design",
    "Visual design basics",
    "Use contrast, color and composition to create a balanced poster.",
    [
      [
        "Composition",
        "Ellen Lupton · Graphic Design: The New Basics",
        [
          [
            "Shape and space",
            "Arrange three shapes around a focal point.",
            "Balance, Negative space",
          ],
          ["Alignment", "Align content to a grid.", "Margins, Columns"],
          ["Hierarchy", "Guide attention with scale.", "Contrast, Emphasis"],
        ],
      ],
      [
        "Color relationships",
        "Josef Albers · Interaction of Color",
        [
          [
            "Hue and value",
            "Compare colors in grayscale.",
            "Brightness, Saturation",
          ],
          [
            "Building a palette",
            "Pair a dominant hue with an accent.",
            "Harmony, Proportion",
          ],
          [
            "Accessible color",
            "Check text for sufficient contrast.",
            "Readability, Contrast ratio",
          ],
        ],
      ],
      [
        "Poster project",
        "Ellen Lupton · Thinking with Type",
        [
          [
            "Type pairing",
            "Choose complementary typefaces.",
            "Serif, Sans serif",
          ],
          ["Spacing", "Refine line and letter spacing.", "Leading, Tracking"],
          [
            "Critique",
            "Evaluate the poster at several sizes.",
            "Legibility, Hierarchy",
          ],
        ],
      ],
    ],
  ),
  sample(
    "music",
    "Music theory essentials",
    "Discover the patterns behind rhythm, melody and chords.",
    [
      [
        "Rhythm",
        "Open Music Theory · Rhythm and Meter",
        [
          ["The pulse", "Tap along to a steady beat.", "Tempo, Beats"],
          [
            "Note lengths",
            "Divide one measure into equal notes.",
            "Duration, Rests",
          ],
          [
            "Meter",
            "Distinguish triple and quadruple time.",
            "Accents, Time signatures",
          ],
        ],
      ],
      [
        "Melody",
        "Open Music Theory · Scales and Scale Degrees",
        [
          ["Pitch", "Match a note across two octaves.", "Frequency, Octaves"],
          [
            "Intervals",
            "Identify the distance between two notes.",
            "Steps, Semitones",
          ],
          [
            "Major scales",
            "Build a major scale from a starting note.",
            "Tonic, Scale degrees",
          ],
        ],
      ],
      [
        "Harmony",
        "Open Music Theory · Triads",
        [
          ["Building triads", "Stack thirds to create a chord.", "Root, Fifth"],
          [
            "Chord quality",
            "Compare major and minor triads.",
            "Thirds, Tonality",
          ],
          [
            "Progressions",
            "Write a four-bar chord sequence.",
            "Cadence, Resolution",
          ],
        ],
      ],
    ],
  ),
];
