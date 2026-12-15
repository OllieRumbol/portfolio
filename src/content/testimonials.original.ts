// The six testimonials as their authors wrote them (spec section 6.1.2, rule 5). Taken
// from the git history of main at f8a8089, which has the owner's fix to the second one:
// src/assets/Testimonials.json gives the order, the names and the roles, and
// public/testimonials/testimonial1.html to testimonial6.html give the text. Each line break
// inside a paragraph is now a space. Nothing else is changed.
//
// Test 18 compares testimonials.ts with this file. Do not edit it.
//
// The authors' spelling is kept here, so the spell check skips the one word it reports.
// cspell:ignore wether
export const originalTestimonials = [
  {
    name: "Jonathon Wigmore",
    role: "Senior Account Manager",
    company: "PageSuite",
    paragraphs: [
      "Ollie has an infectious passion for development & the work that he puts into his roles. He is an inspirational leader, and ensures that everyone involved in a project has the strongest of leaders behind them, prioritising team morale and learning experiences to make projects and tasks run smoothly and effectively.",
      "In the years I have worked with Ollie, his desire to continue his own progression, and help those around him has ensured successful completion of many projects & placed him at the top of the ranks within the company. His drive to work and succeed at a high level is infectious, and undoubtedly has helped me with my own professional progression.",
      "Ollie will be the person within any team that everyone will feel comfortable to come to with problems, both professional and personal. His desire to help people goes above and beyond just a work environment, and he will do everything it takes to make every work experience positive and a learning opportunity.",
      "Ollie's skill and determination is proven by his swift rise from a Junior Developer to a Team Lead, and his work only echoes the drive he has to succeed. Any team would be lucky to welcome Ollie into their ranks. He will bring experience, unbelievable talent and knowledge - but more importantly he will bring a genuinely fantastic person who will undoubtedly tie teams and projects together. Ollie will be an amazing asset to any company.",
    ],
  },
  {
    name: "Kevin Barclay",
    role: "Backend Developer",
    company: "PageSuite",
    paragraphs: [
      "Oliver is one of the most passionate team leads I’ve come across in my years within the industry. He’s extremely hard working, always striving for the best, wether that’s for himself or for his team.",
      "One of his biggest assets to any team is his selfless manner, he will always help those who are in need, wether that is a member of his team or someone else within the company. I’ve not come across someone who has always had a focus on his teams well-being and tried to always be that cornerstone for his team to come to when needed.",
      "Over my brief time getting to know Oliver and working with him, he’s always offered support in anyway he can and if he was unable to resolve my issues, he would go out of his way to discuss with those who could on my behalf.",
      "Oliver will be a great asset to any team, in whatever role he is put into.",
    ],
  },
  {
    name: "Kieran Wrenn",
    role: "Software Engineer",
    company: "PageSuite",
    paragraphs: [
      "Oli, is one of the most passionate team leads I have worked with. He always finds away to increase morale and include everybody in activities, he will always try his up most to ensure his team are happy and improve processes for a better developer experience. Oli will also go above and beyond for his team and as well the business, which shows his level of dedication. He is also a positive role model and mentor to more junior members of the team ensuring that they are looked after and providing an environment and platform for more junior members to ask questions, an example of this was when he came up with the initiative to have a bi-weekly technical round table for the team to ensure more junior members have better access to learning from more senior members of the team.",
      "Oli is confident and has the ability to communicate with a range of stakeholders on technical subjects and also on non-technical subjects and has sound knowledge of the software development lifecycle and agile methodologies.",
      "His passion for tech shows through especially with the development of his JWT Validator nuget package, of which is a product of his own which he has grown. He also takes it upon himself to better his skill set outside working hours to enhance his knowledge around the .NET ecosystem as well as front-end development with react.",
      "I would recommend Oli as a top asset for any team!",
    ],
  },
  {
    name: "Benjamin Loveridge-Rowe",
    role: "Backend Developer",
    company: "PageSuite",
    paragraphs: [
      "Oli is a hardworking, dedicated and highly talented developer who always brings innovative solutions to the team.",
      "Thanks to his passion for writing clean, maintainable code, working on his projects is always an absolute pleasure. He is a quick learner, and is never afraid to pick up something new, which enables him to diversify his skill set quickly and easily.",
      "Always looking for the best way to push a project forward, Oli embraces modern technologies and frameworks to ensure the end product is as polished and efficient as it can be, always using the right tool for the job.",
      "Oli is very adept at foreseeing potential hurdles in a project, which allows him to plan with confidence knowing what issues we may face along the way, and how best to overcome them.",
      "I’ve had the pleasure of working with him every day for some time now, and hope I can continue to do so for a long time to come.",
    ],
  },
  {
    name: "Mark Tanner",
    role: "Software Engineer",
    company: "PageSuite",
    paragraphs: [
      "The first thing that comes to mind when describing Ollie is his passion. He really cares about what he is working on and will always fight to make his projects as good as they possibly can be. Ollie has a great understanding of C# & .Net, as well as amazing frontend skills, especially in vue.js.",
      "Ollie is hardworking, loyal, highly intelligence but also very humble, he will always be the first to admit when he is wrong. His communication skills are top notch and he makes friends with everyone he meets.",
    ],
  },
  {
    name: "Augustine Lau",
    role: "Flutter Developer",
    company: "PageSuite",
    paragraphs: [
      "It’s been an absolute pleasure working with Oliver. He is a very competent and highly skilled backend developer who has excellent problem solving and communication skills. He has taken an overwhelming amount of additional responsibilities outside of what you would expect from a junior developer, he really goes above and beyond.",
      "I have worked with Oliver on many projects. He has an excellent ability to adapt to different situations, coming up with very effective and logical solutions to short sighted problems that has occurred numerous times in past projects. Oliver would be an extremely valuable asset of any team he joins.",
    ],
  },
] as const;
