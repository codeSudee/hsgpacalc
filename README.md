# HS GPA Calc

A free high school GPA calculator. It works out weighted and unweighted GPA by year and overall, and an owl reacts to the result.

**Live site:** [hsgpacalc.com](https://hsgpacalc.com)

![HS GPA Calc](https://raw.githubusercontent.com/codeSudee/codeSudee/main/assets/sites/hsgpacalc.webp)

## What it does

- Handles Regular, Honors, AP, IB and Dual Enrollment classes, with bonus points you can change to match your school
- Three scales: plus/minus, letters only, and 4.33
- Adds a previous cumulative GPA to the classes you enter
- Tells you the average you need to reach a target GPA
- Converts between US GPA and German grades
- English and Spanish versions of the calculator, plus two German pages, including an [Abi-Rechner](https://hsgpacalc.com/de/abi-rechner/)

Grades stay in your browser. There is no sign-up.

## Stack

[Astro](https://astro.build), Tailwind CSS v4 and TypeScript, with GSAP for motion. It runs on Cloudflare Workers.

The GPA maths is in [`src/scripts/gpa.ts`](src/scripts/gpa.ts), with no DOM code in it, so the tests can run it directly.

## Run it locally

You need Node 22.12 or newer.

```bash
npm install
npm run dev
```

Checks for the maths:

```bash
node scripts/gpa.test.mjs
node scripts/gpa-tools.test.mjs
node scripts/abi.test.mjs
```

## Found a wrong number?

[Open an issue](https://github.com/codeSudee/hsgpacalc/issues) with the classes you entered and the GPA you expected.
