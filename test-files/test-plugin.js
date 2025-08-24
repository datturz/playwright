// Test Plugin for MileApp Addons
(function() {
  'use strict';
  
  const TestPlugin = {
    name: 'Test Plugin',
    version: '1.0.0',
    description: 'Test plugin for automated testing',
    
    init: function() {
      console.log('Test Plugin initialized');
    },
    
    execute: function(data) {
      console.log('Test Plugin executing with data:', data);
      return {
        success: true,
        message: 'Test plugin executed successfully'
      };
    },
    
    destroy: function() {
      console.log('Test Plugin destroyed');
    }
  };
  
  // Export for module systems
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TestPlugin;
  }
  
  // AMD
  if (typeof define === 'function' && define.amd) {
    define([], function() {
      return TestPlugin;
    });
  }
  
  // Browser global
  if (typeof window !== 'undefined') {
    window.TestPlugin = TestPlugin;
  }
})();