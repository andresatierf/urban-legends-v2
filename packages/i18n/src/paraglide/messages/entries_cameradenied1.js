/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Cameradenied1Inputs */

const en_entries_cameradenied1 = /** @type {(inputs: Entries_Cameradenied1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Allow camera access in Settings to take a photo.`)
};

const pt_entries_cameradenied1 = /** @type {(inputs: Entries_Cameradenied1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Permite o acesso à câmara nas Definições para tirar uma foto.`)
};

/**
* | output |
* | --- |
* | "Allow camera access in Settings to take a photo." |
*
* @param {Entries_Cameradenied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_cameradenied1 = /** @type {((inputs?: Entries_Cameradenied1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Cameradenied1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_cameradenied1(inputs)
	return en_entries_cameradenied1(inputs)
});
export { entries_cameradenied1 as "entries.cameraDenied" }