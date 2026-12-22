import { readIthinkConfig, type IthinkConfig } from "./ithinkClient";

/** What a courier call can be given instead of the real thing (tests pass fakes). */
export interface IthinkDeps {
  config?: IthinkConfig | null;
  fetchImpl?: typeof fetch;
  now?: Date;
}

export function depsOf(deps: IthinkDeps) {
  return {
    config: deps.config === undefined ? readIthinkConfig() : deps.config,
    fetchImpl: deps.fetchImpl ?? fetch,
    now: deps.now ?? new Date(),
  };
}
