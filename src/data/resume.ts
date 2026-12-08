/**
 * Single source of truth for all résumé content on the site.
 * Source: /workspace/job-hunt/resume/resume_WeiZheng_AOSP_electronic.txt (+ Kotlin variant, profile.md), read 2026-12-07.
 *
 * Rules: no home address or phone number. OTA is described only as
 * "download-and-replace firmware OTA updates (with custom recovery)".
 * Anything in [square brackets] is a placeholder that still needs real data.
 */

export type Link = { label: string; href: string }

export type Role = {
  title: string
  company: string
  location: string
  start: string
  end: string
  /** Shown by default */
  highlights: string[]
  /** Revealed with "Show more" */
  more?: string[]
}

export type Project = {
  name: string
  context: string
  summary: string
  stack: string[]
  /** null = employer work with no public link */
  href: string | null
}

export type SkillGroup = { name: string; blurb: string; items: string[] }

export const profile = {
  name: 'Wei Zheng',
  credential: 'P.Eng.',
  title: 'Senior software engineer',
  lead:
    'I build mobile apps (native and React Native) and work on the Android platform underneath them (AOSP/BSP), plus the backend services, React web apps and DGNSS correction services that connect devices to satellite data.',
  avatarAlt:
    'Stylized 3D character of Wei Zheng in a navy suit and glasses, holding an open laptop, beside a clay diorama of a DGNSS signal path: a satellite sends data to a ground reference station, which feeds a backend server that streams corrections to a phone on the Android platform stack and to a browser window.',
  facts: ['15+ years shipping software'],
  links: {
    linkedin: 'https://www.linkedin.com/in/xing-wei-wei-zheng-74b4a417/',
    github: 'https://github.com/wzheng777',
    email: 'weizheng777@gmail.com',
    /** Public résumé PDF (no address/phone) in public/, resolved under the Vite base path. */
    resumePdf: `${import.meta.env.BASE_URL}Wei-Zheng-Resume.pdf`,
  },
}

export const about = {
  paragraphs: [
    'I have spent more than 15 years building software for every layer of a connected device. At DDS Wireless I designed, architected and built an end-to-end taxi and paratransit platform in React Native for Android and iOS, and customized Android for the taxi and paratransit fleet hardware: board support packages, U-Boot, display and card-reader bring-up, and download-and-replace firmware OTA updates (with custom recovery). At Rx Networks I built GNSS correction software end to end: an Android NTRIP client library in C++, a Java Netty caster, SSR2OSR and DGNSS servers, and the Python pipelines feeding InfluxDB and Grafana. Across jobs I have also built backend services and web and React Native front ends.',
    'I started as an electronics technologist, and lab and debugging work with oscilloscopes, multimeters and signal generators is still part of my toolkit, so I know the hardware well enough to work close to it. I have mentored junior developers and coached new engineers along the way.',
  ],
  details: [
    { label: 'Licence', value: 'Professional Engineer (P.Eng.), software' },
    { label: 'Degree', value: 'Bachelor of Computer Engineering, University of Victoria (2005–2007)' },
    { label: 'Diploma', value: 'Electronics Engineering Technology, Computer Control option, BCIT (2000–2002)' },
    { label: 'Volunteer', value: 'Squadron Sponsoring Committee, 583 Air Cadets, Maple Ridge (2024–present)' },
    { label: 'Open to', value: 'Full-time roles in mobile (Android and React Native), Android platform / AOSP / BSP, and backend / full-stack. Remote or hybrid.' },
  ],
}

export const experience: Role[] = [
  {
    title: 'Senior Software Engineer (Contract)',
    company: 'A.T.S Electro-Lube International Inc.',
    location: 'Delta, BC',
    start: 'Mar 2022',
    end: 'Present',
    highlights: [
      'Refactored the Bluetooth Low Energy implementation for more stable connections and higher data throughput between the Android management app and the lubricators.',
      'Extended the lube management Android app (C#/Xamarin) with geese management features and the statistics behind them.',
    ],
  },
  {
    title: 'Software Engineer',
    company: 'Rx Networks Inc.',
    location: 'Vancouver, BC',
    start: 'Jan 2020',
    end: 'Apr 2024',
    highlights: [
      'Developed and tested an Android NTRIP client library in C++, work that led directly to a partnership announcement with Qualcomm on meter-level location accuracy for mobile devices.',
      'Built an NTRIP caster on Java Netty non-blocking I/O, scaling to 10,000 concurrent connections per server.',
      'Developed and maintained SSR2OSR and DGNSS servers in Java and Maven, improving the accuracy and reliability of real-time geolocation services.',
      'Automated GNSS data processing with Python, NumPy and Pandas, ingesting into InfluxDB for real-time Grafana dashboards.',
    ],
    more: [
      'Implemented identity and access management with Keycloak.',
      'Wrote Kubernetes configuration for resource allocation and uptime, and automated Linux deployment and debugging with Bash.',
      'Built an Android demo app in Kotlin (MVVM, LiveData, Navigation) showing real-time location tracking.',
      'Coached a new engineer joining the team.',
    ],
  },
  {
    title: 'Senior Software Developer',
    company: 'DDS Wireless International Inc.',
    location: 'Richmond, BC',
    start: 'Jan 2019',
    end: '2020',
    highlights: [
      'Designed, architected and built an end-to-end taxi and paratransit platform in React Native for Android and iOS: a digital dispatch app and a passenger hailing app.',
      'Built a React Native map component on the TomTom SDK with turn-by-turn navigation.',
      'Mentored junior developers in React Native on best practices, project structure and problem-solving.',
    ],
  },
  {
    title: 'Mobile Software / Firmware Developer',
    company: 'DDS Wireless International Inc.',
    location: 'Richmond, BC',
    start: 'Jul 2014',
    end: 'Dec 2018',
    highlights: [
      'Customized Android (AOSP) for fleet hardware: custom board support packages and U-Boot, with tuned power-on sequences for LCD and touch controllers.',
      'Led hardware bring-up, including custom USB drivers for secure credit card readers and signal-timing debugging to light up LCD panels.',
      'Implemented download-and-replace firmware OTA updates (with custom recovery) for remote patching of fleet devices.',
    ],
    more: [
      'Fixed boot loops caused by SoC hardware watchdog timeouts by recalibrating kernel keepalive intervals and boot-stage thresholds.',
      'Resolved thermal-throttling freezes: analyzed kernel DVFS states, raised thermal trip points from 70 °C to 80 °C and reduced CPU load in app loops.',
      'Scripted a manufacturing provisioning pipeline that injects Google Mobile Services and system-level privileges.',
      'Built a background telemetry service and a non-blocking, batched sync engine for device analytics.',
      'Designed and developed a native Android taxi meter app with fare calculation and payment integration.',
      'Maintained a jQuery-based dispatch system on Android and set up automated testing with Jenkins, Robotium and Sikuli.',
    ],
  },
  {
    title: 'Software Developer',
    company: 'Ensemble System Inc.',
    location: 'Richmond, BC',
    start: 'Nov 2011',
    end: 'Jul 2014',
    highlights: [
      'Developed a native iOS restaurant rating and search app, and helped build a video streaming iOS app in Objective-C.',
      'Built a video streaming app for Windows 8 tablets (C#, JavaScript, HTML5, CSS) and contributed to a hotel web app in Node.js and Express.',
    ],
    more: ['Designed and implemented a custom Digital Publishing Suite entitlement service for CQ5 and Tomcat.'],
  },
  {
    title: 'Mobile Developer',
    company: 'TBA Digital Inc.',
    location: 'Vancouver, BC',
    start: 'Jan 2011',
    end: 'Nov 2011',
    highlights: ['Developed and maintained mobile applications for Android and iOS.'],
  },
  {
    title: 'Software Developer',
    company: 'Kodak Graphic Communications Canada Company',
    location: 'Burnaby, BC',
    start: 'Oct 2007',
    end: 'Nov 2009',
    highlights: [
      'Built Prinergy Evo features in C++: Color Flow integration, a CORBA interface between the template server and clients, and a Report Demand feature for system statistics.',
      'Wrote a new Perl build script for the Prinergy system and fixed critical Prinergy Evo Server bugs.',
    ],
  },
  {
    title: 'Electronics Development Technologist',
    company: 'Innovative Circuit Technology Ltd.',
    location: 'Langley, BC',
    start: 'Oct 2002',
    end: 'Jul 2003',
    highlights: [
      'Designed, modified and tested power supply and DC/DC converter prototypes, and tested battery charger prototypes.',
      'Analyzed and documented test data, and created bills of materials for manufacturing.',
    ],
  },
]

export const skills: SkillGroup[] = [
  {
    name: 'Mobile',
    blurb: 'Native and cross-platform apps for Android and iOS.',
    items: ['Android (Java, Kotlin)', 'iOS (Objective-C)', 'React Native', 'React', 'Xamarin / C#', 'TomTom SDK', 'Firebase'],
  },
  {
    name: 'Web',
    blurb: 'Browser apps and the services behind them.',
    items: ['React', 'JavaScript', 'jQuery', 'Bootstrap', 'Node.js / Express', 'Redux'],
  },
  {
    name: 'Backend & cloud',
    blurb: 'Backend services that devices and apps talk to.',
    items: ['Java, Netty (NIO)', 'Node.js / Express', 'Keycloak IAM', 'AWS', 'Kubernetes', 'Docker', 'Jenkins, Puppet, CI/CD', 'REST, GraphQL'],
  },
  {
    name: 'GNSS & data',
    blurb: 'Turning raw satellite data into something people can read.',
    items: ['NTRIP client & caster', 'DGNSS / SSR2OSR', 'Python, NumPy, Pandas', 'InfluxDB', 'Grafana', 'Bash automation'],
  },
  {
    name: 'Close to the metal',
    blurb: 'Bringing up boards and keeping devices alive in the field.',
    items: ['AOSP / Android BSP', 'U-Boot', 'Board bring-up', 'Kernel watchdog & thermal tuning', 'USB drivers', 'Bluetooth Low Energy', 'Download-and-replace firmware OTA (custom recovery)', 'C / C++ / JNI'],
  },
  {
    name: 'Hardware lab',
    blurb: 'Where I started, and still comfortable.',
    items: ['Power supply & DC/DC prototyping', 'Oscilloscopes', 'Multimeters', 'Signal generators', 'FCC / ISED / CE regulatory testing'],
  },
]

export const projects: Project[] = [
  {
    name: 'Android NTRIP client library',
    context: 'Rx Networks, 2020–2024',
    summary: 'C++ library that streams GNSS corrections to Android devices. It led directly to a partnership announcement with Qualcomm on meter-level accuracy for phones.',
    stack: ['C++', 'Android', 'JNI', 'NTRIP'],
    href: null,
  },
  {
    name: 'High-concurrency NTRIP caster',
    context: 'Rx Networks, 2020–2024',
    summary: 'Correction-data caster on Java Netty non-blocking I/O, handling 10,000 concurrent connections per server.',
    stack: ['Java', 'Netty', 'Kubernetes', 'Keycloak'],
    href: null,
  },
  {
    name: 'DGNSS and SSR2OSR servers',
    context: 'Rx Networks, 2020–2024',
    summary: 'Java and Maven servers for SSR2OSR and DGNSS processing that improved the accuracy and reliability of real-time geolocation services.',
    stack: ['Java', 'Maven', 'DGNSS', 'SSR2OSR'],
    href: null,
  },
  {
    name: 'Fleet Android platform',
    context: 'DDS Wireless, 2014–2018',
    summary: 'Custom Android for taxi and paratransit hardware: BSP and U-Boot, card-reader USB drivers, LCD bring-up, and download-and-replace firmware OTA updates (with custom recovery).',
    stack: ['AOSP', 'U-Boot', 'Linux kernel', 'C'],
    href: null,
  },
  {
    name: 'Taxi & paratransit apps',
    context: 'DDS Wireless, 2019–2020',
    summary: 'End-to-end React Native platform for Android and iOS with a dispatch app, a hailing app, and a TomTom turn-by-turn map component.',
    stack: ['React Native', 'TomTom SDK', 'Android', 'iOS'],
    href: null,
  },
  {
    name: 'BLE lubricator management',
    context: 'A.T.S Electro-Lube, 2022–present',
    summary: 'Reworked BLE link between the Android management app and field lubricators for steadier connections and higher throughput.',
    stack: ['BLE', 'Xamarin', 'C#', 'Android'],
    href: null,
  },
]
