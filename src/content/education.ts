import type { Degree, School } from "@/types/content";

// The degree and the school, from the old About page (spec section 6.1.9, item 2: the
// degree, the grade and the university come first). The modules are in experience.html's
// order.
export const degree: Degree = {
  title: "1st Class BSc in Computer Science",
  about:
    "University of Kent, 2016 – 2020, with an industry year. Mostly Java in the first two years, with wider topics in the final year.",
  grades: [
    {
      year: "First year",
      mark: 72,
      modules: [
        "Introduction to Object-Oriented Programming",
        "Further Object-Oriented Programming",
        "Foundations of Computing 1",
        "Foundations of Computing 2",
        "Databases and the Web",
        "Computer Systems",
        "Human Computer Interaction",
        "People and Computing",
      ],
    },
    {
      year: "Second year",
      mark: 74,
      modules: [
        "Software Engineering",
        "Algorithms, Correctness and Efficiency",
        "Theory of Computing",
        "Operating Systems and Architecture",
        "Database Systems",
        "Web Development",
        "Functional and Concurrent Programming",
      ],
    },
    {
      year: "Industry year",
      mark: 81,
      modules: ["Software Developer at AXA PPP"],
      placement: true,
    },
    {
      year: "Final year",
      mark: 73,
      modules: [
        "IT Consultancy Project (final year project)",
        "Introduction to Intelligent Systems",
        "Computing Law and Professional Responsibility",
        "Computing in the Classroom",
        "Internet of Things",
        "Programming Language Implementation",
        "Theory and Practice of Concurrency",
      ],
    },
  ],
};

export const school: School = {
  name: "John Wallis Academy, Ashford",
  about: "Secondary school and sixth form, 2009 – 2016",
  results: [
    {
      lead: "3 A levels",
      text: "Computing (C), Geography (C), and IT BTEC (Double Distinction Star)",
    },
    { lead: "12 GCSEs and 2 BTECs", text: "Grades A* to C" },
  ],
};
