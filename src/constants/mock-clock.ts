import config from "../../mocks/data/mock-config.json";

export const APBA_MOCK_CLOCK = {
  currentDate: config.mockNow.slice(0, 10),
  currentDateTime: config.mockNow,
  timeZone: config.leagueTimeZone,
} as const;
