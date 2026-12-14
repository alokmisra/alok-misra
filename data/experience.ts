export interface ExperienceItem {
  title: string;
  institution: string;
  period: string;
  description: string;
  type: "employment" | "education";
  url?: string;
  identifiers?: Record<string, string>;
}

export const experience: readonly ExperienceItem[] = [
  {
    title: "Professor, DevOps (School of Computer Science and Engineering)",
    institution: "Lovely Professional University",
    period: "JAN 2023 – PRESENT",
    description: "Jalandhar–Delhi G.T. Road, Phagwara, Punjab (India) 144411",
    type: "employment",
    url: "https://lpu.in",
    identifiers: { ROR: "https://ror.org/00et6q107", WIKIDATA: "Q5756621" }
  },
  {
    title: "Assistant Professor (Computer Science and Engineering)",
    institution: "Institute of Engineering & Technology",
    period: "FEB 2021 – APR 2022",
    description: "Lucknow, Uttar Pradesh, IN",
    url: "https://www.ietlucknow.ac.in",
    type: "employment",
    identifiers: { WIKIDATA: "Q6040291" }
  },
  {
    title: "Assistant Professor (Computer Science and Engineering)",
    institution: "Shri Ramswaroop Memorial College of Engineering and Management",
    period: "MAR 2003 – FEB 2021",
    description: "Lucknow, Uttar Pradesh, IN",
    type: "employment",
    url: "http://www.srmcem.ac.in",
    identifiers: { RINGGOLD: "125860", ISNI: "000000040419018X" }
  },
  {
    title: "Ph.D (Computer Science and Engineering)",
    institution: "AKTU, Lucknow, Uttar Pradesh, IN",
    period: "GRADUATED 2020",
    description: "",
    type: "education",
    url: "https://aktu.ac.in",
    identifiers: { ISNI: "0000000107339339" }
  },
  {
    title: "M. Tech",
    institution: "Indian Institute of Technology Guwahati, Assam, IN",
    period: "JUL 2007 – JUL 2009",
    description: "",
    type: "education",
    url: "http://www.iitg.ac.in",
    identifiers: { RINGGOLD: "28678", ISNI: "0000000118878311" }
  }
];
