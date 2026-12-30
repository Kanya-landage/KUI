import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';

// Load the library's real stylesheet (tokens + scoped globals + components),
// exactly as a consumer would via `@kanya/ui/styles.css`.
import '../src/styles/index.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],

  // Toolbar switches for the theme and contrast tokens in semantic.css
  globalTypes: {
    theme: {
      description: 'KUI colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    contrast: {
      description: 'KUI contrast mode',
      toolbar: {
        title: 'Contrast',
        icon: 'contrast',
        items: [
          { value: 'normal', title: 'Normal contrast' },
          { value: 'high', title: 'High contrast' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    contrast: 'normal',
  },

  // Render every story inside the KUI boundary so the scoped globals,
  // theme and contrast tokens apply the same way they do in a consumer app.
  decorators: [
    (Story, context) => (
      <div
        className="kui-root"
        data-kui-theme={context.globals.theme === 'dark' ? 'dark' : undefined}
        data-kui-contrast={context.globals.contrast === 'high' ? 'high' : undefined}
        style={{ padding: '1.5rem' }}
      >
        <Story />
      </div>
    ),
  ],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Fail story tests on accessibility violations instead of only reporting them
    a11y: {
      test: 'error',
    },
  },
});
