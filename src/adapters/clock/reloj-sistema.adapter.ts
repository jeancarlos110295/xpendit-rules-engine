import type { RelojPort } from "../../core/application/ports/reloj.port";

export class AdaptadorRelojSistema implements RelojPort {
  now(): Date {
    return new Date();
  }
}
