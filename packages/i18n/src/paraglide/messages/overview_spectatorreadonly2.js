/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Spectatorreadonly2Inputs */

const en_overview_spectatorreadonly2 = /** @type {(inputs: Overview_Spectatorreadonly2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration is closed: you are following this competition.`)
};

const pt_overview_spectatorreadonly2 = /** @type {(inputs: Overview_Spectatorreadonly2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As inscrições estão fechadas: estás a acompanhar esta competição.`)
};

/**
* | output |
* | --- |
* | "Registration is closed: you are following this competition." |
*
* @param {Overview_Spectatorreadonly2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_spectatorreadonly2 = /** @type {((inputs?: Overview_Spectatorreadonly2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Spectatorreadonly2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_spectatorreadonly2(inputs)
	return en_overview_spectatorreadonly2(inputs)
});
export { overview_spectatorreadonly2 as "overview.spectatorReadOnly" }