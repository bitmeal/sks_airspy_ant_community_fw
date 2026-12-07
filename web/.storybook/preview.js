import '../src/routes/layout.css';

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
    (story) => {
      document.documentElement.setAttribute('data-theme', 'nord');
      return story();
    },
  ],
};

export default preview;