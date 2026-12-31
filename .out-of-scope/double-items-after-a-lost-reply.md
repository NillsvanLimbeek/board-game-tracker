# Preventing a second Section or House rule after a lost reply

When a new **Section** or **House rule** is stored but the server's reply gets lost, the editor says that saving failed. "Try again" then adds it a second time.

## Why this is out of scope

The connection has to drop in the short moment between storing and replying. No text is lost when it does, and the extra Section or House rule is easy to delete.

The server adds a row for every request and can't tell a retry from a new one. A fix would send an id made when the editor opens, which touches both tables, the contracts and both editors. Returning the existing row for a known id isn't enough either: the text can be edited before "Try again", so the retry has to store the newest fields.

This is about adding something twice. A retry that loses text is a different case, and worth fixing.

## Prior requests

- Issue #120: "Don't add a Section or House rule twice when saving is retried"
