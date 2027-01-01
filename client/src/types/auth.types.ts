export type Session = {
  subject: string;
  name: string;
  token: () => Promise<string>;
};
