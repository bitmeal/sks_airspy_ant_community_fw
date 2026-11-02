import '../src/routes/layout.css';
import { App } from 'konsta/svelte';

/** @type { import('@storybook/sveltekit').Preview } */
const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story) => {
      return {
        Component: App,
        props: {
          theme: 'material',
        },
        slots: {
          default: {
            component: Story,
          }
        }
      };
    }
  ],
};

export default preview;