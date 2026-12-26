export default defineAppConfig({
  ui: {
    colors: {
      primary: 'cyan',
      warning: 'purple',
      neutral: 'zinc'
    },
    prose: {
      // Code block filename icons from the locally installed collections (the default would be vscode-icons).
      codeIcon: {
        java: 'i-simple-icons-openjdk',
        kt: 'i-simple-icons-kotlin',
        kts: 'i-simple-icons-gradle',
        gradle: 'i-simple-icons-gradle',
        maven: 'i-simple-icons-apachemaven',
        xml: 'i-lucide-file-code'
      }
    },
    contentNavigation: {
      slots: {
        // Nested section labels ("Combat profiles", "Global configuration") are truncated at deeper levels in the
        // 1440 px sidebar: wrap them instead, and indent each level less (default ms-5).
        linkTitle: 'whitespace-normal wrap-break-word text-left',
        listWithChildren: 'ms-3 border-s border-default'
      }
    },
    button: {
      slots: {
        base: 'font-semibold transition-all duration-200'
      },
      compoundVariants: [{
        color: 'primary' as const,
        variant: 'solid' as const,
        class: 'hover:bg-primary active:bg-primary shadow-[0_0_20px_var(--btn-glow)] hover:shadow-[0_0_30px_var(--btn-glow-hover)] hover:-translate-y-px active:translate-y-0 [--btn-glow:color-mix(in_oklch,var(--ui-primary)_25%,transparent)] [--btn-glow-hover:color-mix(in_oklch,var(--ui-primary)_35%,transparent)]'
      }, {
        // Light mode: bg-elevated is nearly white, so only the label would show without an edge and a shadow.
        color: 'neutral' as const,
        variant: 'soft' as const,
        class: 'shadow-sm ring ring-inset ring-default dark:shadow-none dark:ring-0'
      }, {
        size: 'xs' as const,
        square: false,
        class: { base: 'px-3' }
      }, {
        size: ['sm', 'md'] as const,
        square: false,
        class: { base: 'px-4' }
      }, {
        size: 'lg' as const,
        square: false,
        class: { base: 'px-5' }
      }, {
        size: 'xl' as const,
        square: false,
        class: { base: 'px-6' }
      }]
    }
  }
})
