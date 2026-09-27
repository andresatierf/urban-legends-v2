/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Missionclaim1Inputs */

const en_shell_missionclaim1 = /** @type {(inputs: Shell_Missionclaim1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission claim`)
};

const pt_shell_missionclaim1 = /** @type {(inputs: Shell_Missionclaim1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido de missão`)
};

/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Shell_Missionclaim1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_missionclaim1 = /** @type {((inputs?: Shell_Missionclaim1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Missionclaim1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_missionclaim1(inputs)
	return en_shell_missionclaim1(inputs)
});
export { shell_missionclaim1 as "shell.missionClaim" }