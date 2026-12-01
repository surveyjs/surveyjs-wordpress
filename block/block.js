var el = wp.element.createElement;
var registerBlockType = wp.blocks.registerBlockType;
var ComboboxControl = wp.components.ComboboxControl;
var Placeholder = wp.components.Placeholder;
var PanelBody = wp.components.PanelBody;
var InspectorControls = wp.blockEditor.InspectorControls;
var useBlockProps = wp.blockEditor.useBlockProps;
var ExternalLink = wp.components.ExternalLink;
var Dropdown = wp.components.Dropdown;
var Button = wp.components.Button;
var __ = wp.i18n.__;
var sprintf = wp.i18n.sprintf;
var blockIcon = el(
  "svg",
  { xmlns: "http://www.w3.org/2000/svg", viewBox: "-16 -16 160 160", width: 24, height: 24, "aria-hidden": true, focusable: false },
  el("path", { fill: "currentColor", fillRule: "evenodd", clipRule: "evenodd", d: "M86.4004 0C100.961 2.3373e-10 108.242 0.000179529 113.804 2.83398C118.696 5.32669 122.673 9.3041 125.166 14.1963C128 19.7579 128 27.0385 128 41.5996V86.4004C128 100.961 128 108.242 125.166 113.804C122.673 118.696 118.696 122.673 113.804 125.166C108.242 128 100.961 128 86.4004 128H41.5996C27.0385 128 19.7579 128 14.1963 125.166C9.3041 122.673 5.32669 118.696 2.83398 113.804C0.000179291 108.242 2.29257e-10 100.961 0 86.4004V41.5996C2.3373e-10 27.0385 0.000179529 19.7579 2.83398 14.1963C5.32669 9.3041 9.3041 5.32669 14.1963 2.83398C19.7579 0.000179291 27.0385 2.29257e-10 41.5996 0H86.4004ZM44.2803 32.4531C41.2403 32.4531 38.5468 32.9202 36.2002 33.8535C33.8536 34.7868 31.8802 36.0266 30.2803 37.5732C28.6803 39.1199 27.4529 40.8936 26.5996 42.8936C25.7731 44.8934 25.3604 46.9472 25.3604 49.0537C25.3604 51.6935 25.7338 53.9202 26.4805 55.7334C27.2537 57.5197 28.2665 59.013 29.5195 60.2129C30.7728 61.4128 32.1999 62.3862 33.7998 63.1328C35.3998 63.8795 37.0264 64.5204 38.6797 65.0537C40.3329 65.587 41.9597 66.0799 43.5596 66.5332C45.1595 66.9865 46.5866 67.5463 47.8398 68.2129C49.0932 68.8529 50.0932 69.6533 50.8398 70.6133C51.6131 71.5732 52 72.8131 52 74.333C52 77.0529 51.1603 79.1466 49.4805 80.6133C47.8005 82.0532 45.4268 82.7734 42.3604 82.7734C40.3605 82.7734 38.6401 82.5069 37.2002 81.9736C35.7869 81.4137 34.5471 80.7994 33.4805 80.1328C32.4138 79.4661 31.4931 78.8663 30.7197 78.333C29.9465 77.7731 29.2262 77.4932 28.5596 77.4932C28.0797 77.4932 27.6267 77.627 27.2002 77.8936C26.7735 78.1336 26.4268 78.4401 26.1602 78.8135L23 83.9736C24.1199 85.1201 25.4001 86.1595 26.8398 87.0928C28.2798 88.0261 29.8138 88.8265 31.4404 89.4932C33.0936 90.1597 34.8132 90.667 36.5996 91.0137C38.3863 91.387 40.2 91.5732 42.04 91.5732C45.2399 91.5732 48.0796 91.0928 50.5596 90.1328C53.0396 89.1461 55.1332 87.8128 56.8398 86.1328C58.5731 84.4262 59.8798 82.4395 60.7598 80.1729C61.6663 77.8797 62.1201 75.4266 62.1201 72.8135C62.1201 70.4135 61.7333 68.3733 60.96 66.6934C60.2133 65.0134 59.2133 63.5998 57.96 62.4531C56.7066 61.2798 55.2797 60.3199 53.6797 59.5732C52.0798 58.8 50.4397 58.1332 48.7598 57.5732C47.0798 56.9866 45.4398 56.4402 43.8398 55.9336C42.2399 55.4269 40.8129 54.8529 39.5596 54.2129C38.3065 53.5729 37.2928 52.8001 36.5195 51.8936C35.7729 50.9869 35.4004 49.8531 35.4004 48.4932C35.4004 47.4265 35.5866 46.4532 35.96 45.5732C36.3333 44.6666 36.893 43.8929 37.6396 43.2529C38.413 42.6129 39.3605 42.1201 40.4805 41.7734C41.6004 41.4002 42.9072 41.2129 44.4004 41.2129C46.0535 41.2129 47.4798 41.4269 48.6797 41.8535C49.9062 42.2535 50.9733 42.7063 51.8799 43.2129C52.7865 43.7196 53.5602 44.1866 54.2002 44.6133C54.8668 45.0132 55.4801 45.2129 56.04 45.2129C56.5734 45.2129 57.0137 45.0935 57.3604 44.8535C57.7336 44.5868 58.0804 44.1732 58.4004 43.6133L61.0801 38.5332C59.0534 36.6132 56.5997 35.1204 53.7197 34.0537C50.8398 32.9871 47.6935 32.4532 44.2803 32.4531ZM74.5166 60.085V80.0957C74.5166 81.2619 74.4106 82.2581 74.1973 83.083C73.984 83.8934 73.6638 84.5545 73.2373 85.0664C72.8249 85.5784 72.3054 85.9555 71.6797 86.1973C71.054 86.4248 70.3359 86.539 69.5254 86.5391C68.9281 86.5391 68.4295 86.4892 68.0312 86.3896C67.6474 86.2901 67.3345 86.2402 67.0928 86.2402C66.7089 86.2403 66.4106 86.34 66.1973 86.5391C65.9982 86.7239 65.8767 86.9724 65.834 87.2852C65.8127 87.5696 65.7895 87.8542 65.7646 88.1387L65.6045 89.8457C65.5796 90.1299 65.5574 90.4141 65.5361 90.6982C66.3467 90.8973 67.1219 91.0397 67.8613 91.125C68.6007 91.2245 69.3543 91.2744 70.1221 91.2744C71.8002 91.2744 73.2724 91.0115 74.5381 90.4854C75.8039 89.9591 76.8562 89.205 77.6953 88.2236C78.5486 87.2423 79.1886 86.0549 79.6152 84.6611C80.0419 83.2674 80.2559 81.7029 80.2559 79.9678V60.085H74.5166ZM95.7305 59.7441C94.1092 59.7441 92.6724 59.9925 91.4209 60.4902C90.1694 60.988 89.117 61.6498 88.2637 62.4746C87.4103 63.2995 86.7559 64.2458 86.3008 65.3125C85.86 66.379 85.6396 67.4743 85.6396 68.5977C85.6397 70.0055 85.8391 71.1931 86.2373 72.1602C86.6497 73.1129 87.19 73.9099 87.8584 74.5498C88.5267 75.1896 89.2876 75.7083 90.1406 76.1064C90.9939 76.5046 91.8615 76.8464 92.7432 77.1309C93.6249 77.4153 94.4933 77.6781 95.3467 77.9199C96.1998 78.1617 96.9606 78.4609 97.6289 78.8164C98.2971 79.1576 98.8304 79.5839 99.2285 80.0957C99.641 80.6077 99.8477 81.2694 99.8477 82.0801C99.8476 83.5307 99.3999 84.6475 98.5039 85.4297C97.6079 86.1977 96.3416 86.5811 94.7061 86.5811C93.6395 86.581 92.7221 86.4387 91.9541 86.1543C91.2004 85.8557 90.5386 85.5294 89.9697 85.1738C89.4009 84.8183 88.9105 84.4973 88.498 84.2129C88.0859 83.9145 87.702 83.7658 87.3467 83.7656C87.0908 83.7656 86.8486 83.8364 86.6211 83.9785C86.3935 84.1065 86.2086 84.2706 86.0664 84.4697L84.3809 87.2217C84.9782 87.8332 85.6608 88.388 86.4287 88.8857C87.1966 89.3834 88.0145 89.8095 88.8818 90.165C89.7635 90.5205 90.6811 90.7907 91.6338 90.9756C92.5866 91.1747 93.5539 91.2744 94.5352 91.2744C96.2416 91.2744 97.7565 91.0187 99.0791 90.5068C100.402 89.9806 101.518 89.2691 102.429 88.373C103.353 87.4628 104.05 86.4032 104.52 85.1943C105.003 83.9714 105.245 82.6631 105.245 81.2695C105.245 79.9895 105.038 78.9009 104.626 78.0049C104.228 77.1092 103.695 76.3556 103.026 75.7441C102.358 75.1184 101.596 74.6062 100.743 74.208C99.8899 73.7956 99.015 73.4402 98.1191 73.1416C97.2232 72.8288 96.3484 72.5368 95.4951 72.2666C94.642 71.9964 93.8812 71.6909 93.2129 71.3496C92.5446 71.0083 92.0042 70.5957 91.5918 70.1123C91.1936 69.6288 90.9942 69.0241 90.9941 68.2988C90.9941 67.7299 91.0939 67.2105 91.293 66.7412C91.4921 66.2578 91.7904 65.8452 92.1885 65.5039C92.6008 65.1627 93.106 64.8997 93.7031 64.7148C94.3004 64.5158 94.9976 64.416 95.7939 64.416C96.6757 64.416 97.4371 64.5303 98.0771 64.7578C98.731 64.9711 99.2998 65.2123 99.7832 65.4824C100.267 65.7526 100.679 66.002 101.021 66.2295C101.376 66.4428 101.703 66.5498 102.002 66.5498C102.286 66.5498 102.521 66.4854 102.706 66.3574C102.905 66.2152 103.09 65.9948 103.261 65.6963L104.69 62.9863C103.61 61.9624 102.301 61.1665 100.765 60.5977C99.2288 60.0288 97.5508 59.7442 95.7305 59.7441Z" })
);
var chevronDownIcon = el(
  "svg",
  { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", width: 24, height: 24, "aria-hidden": true, focusable: false },
  el("path", { d: "M17.5 11.6L12 16l-5.5-4.4.9-1.2L12 14l4.5-3.6 1 1.2z" })
);
var surveysArray = this.surveys;
var editFormUrl = this.surveyjsBlock.editUrl;
var legacyIds = this.surveyjsBlock.legacyIds || {};
var trashedForms = this.surveyjsBlock.trashed || {};
var trashUrl = this.surveyjsBlock.trashUrl;
var surveys = {};

for (var i = 0; i < surveysArray.length; i++) {
  var survey = surveysArray[i];
  surveys[survey.id] = {
    name: survey.name
  };
}

var options = surveysArray.map(function(survey) {
  return {
    label: survey.name,
    value: String(survey.id)
  };
});

function resolveSurveyId(attributes) {
  var surveyid = attributes.surveyid;
  var legacyId = legacyIds[surveyid];
  var isLegacyBlock = /^\s*\[Survey\s/.test(attributes.shortcode || "");
  if (legacyId && (isLegacyBlock || !surveys[surveyid])) {
    return String(legacyId);
  }
  return surveyid;
}

function getShortcode(surveyid) {
  return '[surveyjs id="' + surveyid + '" title="' + surveys[surveyid].name.replace(/["\[\]]/g, "") + '"] ';
}

registerBlockType("sjs/gutenberg-block", {
  apiVersion: 3,

  title: "SurveyJS Forms",

  icon: blockIcon,

  category: "common",

  supports: {
    align: ["wide", "full"]
  },

  edit: function(props) {
    var attributes = props.attributes;
    var setAttributes = props.setAttributes;
    var surveyid = resolveSurveyId(attributes);
    var selected = surveys[surveyid] ? String(surveyid) : null;
    var trashedName = selected ? undefined : trashedForms[surveyid];
    var inTrash = trashedName !== undefined;

    function onSurveyChange(value) {
      setAttributes({
        surveyid: value || "none",
        shortcode: value ? getShortcode(value) : ""
      });
    }

    function formSelector(props) {
      return el(ComboboxControl, Object.assign({
        label: __("Choose form to insert", "surveyjs"),
        placeholder: __("Search forms…", "surveyjs"),
        value: selected,
        options: options,
        onChange: onSurveyChange,
        __nextHasNoMarginBottom: true
      }, props));
    }

    var formDropdown = el(Dropdown, {
      popoverProps: { placement: "bottom-start" },
      renderToggle: function(toggle) {
        return el(
          Button,
          {
            variant: selected ? "secondary" : "primary",
            icon: chevronDownIcon,
            iconPosition: "right",
            "aria-expanded": toggle.isOpen,
            onClick: toggle.onToggle,
            __next40pxDefaultSize: true
          },
          selected ? surveys[selected].name : __("Choose a form", "surveyjs")
        );
      },
      renderContent: function(content) {
        return el(
          "div",
          { style: { padding: "16px", width: "300px" } },
          formSelector({
            hideLabelFromVision: true,
            onChange: function(value) {
              onSurveyChange(value);
              if (value) {
                content.onClose();
              }
            }
          })
        );
      }
    });

    var inspectorControl = el(
      InspectorControls,
      {},
      el(
        PanelBody,
        { title: __("Embed a form on your site", "surveyjs") },
        formSelector({
          help: selected && el(ExternalLink, { href: editFormUrl + "&id=" + encodeURIComponent(selected) }, __("Edit this form", "surveyjs"))
        })
      )
    );

    return el(
      "div",
      useBlockProps(),
      el(
        Placeholder,
        {
          icon: blockIcon,
          label: "SurveyJS",
          instructions: inTrash
            ? sprintf(__("The form “%s” is in the Trash, so it is not shown on the site. Restore it or choose another form.", "surveyjs"), trashedName)
            : __("Choose form to insert", "surveyjs")
        },
        formDropdown,
        inTrash && el(ExternalLink, { href: trashUrl }, __("Open the Trash", "surveyjs")),
        inspectorControl
      )
    );
  },

  save: function() {
    return null; // This block is rendered on PHP side.
  }
});
