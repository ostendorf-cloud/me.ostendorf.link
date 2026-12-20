// SPDX-License-Identifier: Apache-2.0

// The root address has no content. This script sends the visitor to a language: the language of the
// browser, then German. Without a script the page refreshes to the German start page and shows a
// link for each language. Keep the codes in step with shared/settings.ts.
;(function () {
  try {
    var languages = ['de-DE', 'en-US']
    var target = languages[0]
    var preferred =
      navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]
    for (var i = 0; i < preferred.length; i++) {
      // A browser tag matches a code by its first two letters: de, de-AT and en-GB all match.
      var tag = String(preferred[i]).toLowerCase().slice(0, 2)
      var match = languages.filter(function (code) {
        return code.slice(0, 2).toLowerCase() === tag
      })[0]
      if (match) {
        target = match
        break
      }
    }
    window.location.replace('/' + target + '/vtech/' + window.location.search + window.location.hash)
  } catch (error) {
    // The links on the page still work.
  }
})()
