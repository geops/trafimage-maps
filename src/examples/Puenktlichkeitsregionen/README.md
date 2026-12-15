Example for the _Punctuality regions_ embed.

```js
import "trafimage-maps";
import Editor from "react-styleguidist/lib/client/rsg-components/Editor";
import getHtmlPageCode from "../getHtmlPageCode";

const App = () => {
  return (
    <>
      <div className="container">
        <trafimage-maps
          appName="puenktlichkeitsregionen"
          apiKey={apiKey}
          width="100%"
          height="500px"
        />
      </div>
      <br />
      <Editor
        code={getHtmlPageCode(
          `<!--Please contact sbb_map@geops.ch for your own API key-->\n      <trafimage-maps\n\tappName="puenktlichkeitsregionen"\n\tapiKey="${window.apiKey}"\n      />`,
        )}
        onChange={(code) => null} //setCode(code)}
      />
    </>
  );
};
<App />;
```
