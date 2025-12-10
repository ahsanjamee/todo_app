import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import './style/global.css';

import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import ReactDOM from "react-dom/client";
import { Routes } from "./routes/Routes";
import { theme } from "./theme";
import { queryClient } from "./utils/reactQueryClient";

const bootstrap = async () => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={theme}>
        <Routes />
        <Notifications position="top-right" autoClose={2000} zIndex={999999} />
      </MantineProvider>
    </QueryClientProvider>
  );
};

bootstrap();
