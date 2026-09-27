/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Inbox_Minutesago1Inputs */

const en_inbox_minutesago1 = /** @type {(inputs: Inbox_Minutesago1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} minute ago`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} minutes ago`);
	return /** @type {LocalizedString} */ ("inbox.minutesAgo");
};

const pt_inbox_minutesago1 = /** @type {(inputs: Inbox_Minutesago1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`há ${i?.count} minuto`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`há ${i?.count} minutos`);
	return /** @type {LocalizedString} */ ("inbox.minutesAgo");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} minute ago" |
* | "other" | "{count} minutes ago" |
*
* @param {Inbox_Minutesago1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_minutesago1 = /** @type {((inputs: Inbox_Minutesago1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Minutesago1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_minutesago1(inputs)
	return en_inbox_minutesago1(inputs)
});
export { inbox_minutesago1 as "inbox.minutesAgo" }