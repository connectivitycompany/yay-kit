/** People in the call and a scripted conversation for captions. Swap for your WebRTC SDK. */
export interface Participant { id: string; name: string; initials: string; tone: "tomato" | "sky" | "berry" | "mint" | "sunny"; muted: boolean; camera: boolean; colors: [string, string] }

export const meetingTitle = "Weekly design sync";

export const participants: Participant[] = [
  { id: "me", name: "Ani Martirosyan", initials: "AM", tone: "tomato", muted: false, camera: true, colors: ["#4d6b00", "#a4c639"] },
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky", muted: false, camera: true, colors: ["#1f6f6c", "#8fcfcb"] },
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry", muted: true, camera: true, colors: ["#7b2d3b", "#e8a0ae"] },
  { id: "levon", name: "Levon Avagyan", initials: "LA", tone: "mint", muted: false, camera: false, colors: ["#3b445d", "#97a4c7"] },
  { id: "nare", name: "Nare Sargsyan", initials: "NS", tone: "sunny", muted: true, camera: true, colors: ["#b17f05", "#ebb85a"] },
  { id: "karen", name: "Karen Petrosyan", initials: "KP", tone: "sky", muted: false, camera: false, colors: ["#56528f", "#bbbaf6"] },
];

/** Who speaks, and what the captions say, in a loop. */
export const script: { who: string; text: string }[] = [
  { who: "sam", text: "Okay, let's start with the launch banner." },
  { who: "levon", text: "I pushed the new version to staging an hour ago." },
  { who: "sam", text: "The olive works much better on the sage background." },
  { who: "karen", text: "Can we make the button text a bit bigger on phones?" },
  { who: "levon", text: "Sure, I'll bump it to eighteen pixels." },
  { who: "sam", text: "Great. Mia, anything on the holo pack?" },
];

export const chatSeed = [
  { id: "c1", who: "mia", text: "Sorry, on mute — the printer is loud 🙈", at: -6 },
  { id: "c2", who: "nare", text: "Figma link: lemon.design/launch-banner", at: -4 },
];
