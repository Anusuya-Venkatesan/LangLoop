// import React from "react";
// import { render } from "@testing-library/react";
// import { MemoryRouter } from "react-router-dom";
// import { Provider } from "react-redux";
// import CreateDeck from "./components/decks/CreateDeck";

// const store = {
//   getState: () => ({ auth: {} }),
//   subscribe: () => () => {},
//   dispatch: () => {},
// };

// test("CreateDeck renders", () => {
//   render(
//     <Provider store={store}>
//       <MemoryRouter>
//         <CreateDeck />
//       </MemoryRouter>
//     </Provider>
//   );
// });

import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import CreateDeck from "../components/decks/CreateDeck";

const store = {
  getState: () => ({ auth: {} }),
  subscribe: () => () => {},
  dispatch: () => {},
};

test("CreateDeck renders", () => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <CreateDeck />
      </MemoryRouter>
    </Provider>
  );
});