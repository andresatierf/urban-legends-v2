/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Inbox_Hoursago1Inputs */

const en_inbox_hoursago1 = /** @type {(inputs: Inbox_Hoursago1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} hour ago`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} hours ago`);
	return /** @type {LocalizedString} */ ("inbox.hoursAgo");
};

const pt_inbox_hoursago1 = /** @type {(inputs: Inbox_Hoursago1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`há ${i?.count} hora`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`há ${i?.count} horas`);
	return /** @type {LocalizedString} */ ("inbox.hoursAgo");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} hour ago" |
* | "other" | "{count} hours ago" |
*
* @param {Inbox_Hoursago1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_hoursago1 = /** @type {((inputs: Inbox_Hoursago1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Hoursago1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_hoursago1(inputs)
	return en_inbox_hoursago1(inputs)
});
export { inbox_hoursago1 as "inbox.hoursAgo" }