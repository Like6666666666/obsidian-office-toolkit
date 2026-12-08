var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/@mozilla/readability/Readability.js
var require_Readability = __commonJS({
  "node_modules/@mozilla/readability/Readability.js"(exports2, module2) {
    function Readability2(doc, options) {
      if (options && options.documentElement) {
        doc = options;
        options = arguments[2];
      } else if (!doc || !doc.documentElement) {
        throw new Error(
          "First argument to Readability constructor should be a document object."
        );
      }
      options = options || {};
      this._doc = doc;
      this._docJSDOMParser = this._doc.firstChild.__JSDOMParser__;
      this._articleTitle = null;
      this._articleByline = null;
      this._articleDir = null;
      this._articleSiteName = null;
      this._attempts = [];
      this._metadata = {};
      this._debug = !!options.debug;
      this._maxElemsToParse = options.maxElemsToParse || this.DEFAULT_MAX_ELEMS_TO_PARSE;
      this._nbTopCandidates = options.nbTopCandidates || this.DEFAULT_N_TOP_CANDIDATES;
      this._charThreshold = options.charThreshold || this.DEFAULT_CHAR_THRESHOLD;
      this._classesToPreserve = this.CLASSES_TO_PRESERVE.concat(
        options.classesToPreserve || []
      );
      this._keepClasses = !!options.keepClasses;
      this._serializer = options.serializer || function(el) {
        return el.innerHTML;
      };
      this._disableJSONLD = !!options.disableJSONLD;
      this._allowedVideoRegex = options.allowedVideoRegex || this.REGEXPS.videos;
      this._linkDensityModifier = options.linkDensityModifier || 0;
      this._flags = this.FLAG_STRIP_UNLIKELYS | this.FLAG_WEIGHT_CLASSES | this.FLAG_CLEAN_CONDITIONALLY;
      if (this._debug) {
        let logNode = function(node) {
          if (node.nodeType == node.TEXT_NODE) {
            return `${node.nodeName} ("${node.textContent}")`;
          }
          let attrPairs = Array.from(node.attributes || [], function(attr) {
            return `${attr.name}="${attr.value}"`;
          }).join(" ");
          return `<${node.localName} ${attrPairs}>`;
        };
        this.log = function() {
          if (typeof console !== "undefined") {
            let args = Array.from(arguments, (arg) => {
              if (arg && arg.nodeType == this.ELEMENT_NODE) {
                return logNode(arg);
              }
              return arg;
            });
            args.unshift("Reader: (Readability)");
            console.log(...args);
          } else if (typeof dump !== "undefined") {
            var msg = Array.prototype.map.call(arguments, function(x) {
              return x && x.nodeName ? logNode(x) : x;
            }).join(" ");
            dump("Reader: (Readability) " + msg + "\n");
          }
        };
      } else {
        this.log = function() {
        };
      }
    }
    Readability2.prototype = {
      FLAG_STRIP_UNLIKELYS: 1,
      FLAG_WEIGHT_CLASSES: 2,
      FLAG_CLEAN_CONDITIONALLY: 4,
      // https://developer.mozilla.org/en-US/docs/Web/API/Node/nodeType
      ELEMENT_NODE: 1,
      TEXT_NODE: 3,
      // Max number of nodes supported by this parser. Default: 0 (no limit)
      DEFAULT_MAX_ELEMS_TO_PARSE: 0,
      // The number of top candidates to consider when analysing how
      // tight the competition is among candidates.
      DEFAULT_N_TOP_CANDIDATES: 5,
      // Element tags to score by default.
      DEFAULT_TAGS_TO_SCORE: "section,h2,h3,h4,h5,h6,p,td,pre".toUpperCase().split(","),
      // The default number of chars an article must have in order to return a result
      DEFAULT_CHAR_THRESHOLD: 500,
      // All of the regular expressions in use within readability.
      // Defined up here so we don't instantiate them repeatedly in loops.
      REGEXPS: {
        // NOTE: These two regular expressions are duplicated in
        // Readability-readerable.js. Please keep both copies in sync.
        unlikelyCandidates: /-ad-|ai2html|banner|breadcrumbs|combx|comment|community|cover-wrap|disqus|extra|footer|gdpr|header|legends|menu|related|remark|replies|rss|shoutbox|sidebar|skyscraper|social|sponsor|supplemental|ad-break|agegate|pagination|pager|popup|yom-remote/i,
        okMaybeItsACandidate: /and|article|body|column|content|main|shadow/i,
        positive: /article|body|content|entry|hentry|h-entry|main|page|pagination|post|text|blog|story/i,
        negative: /-ad-|hidden|^hid$| hid$| hid |^hid |banner|combx|comment|com-|contact|footer|gdpr|masthead|media|meta|outbrain|promo|related|scroll|share|shoutbox|sidebar|skyscraper|sponsor|shopping|tags|widget/i,
        extraneous: /print|archive|comment|discuss|e[\-]?mail|share|reply|all|login|sign|single|utility/i,
        byline: /byline|author|dateline|writtenby|p-author/i,
        replaceFonts: /<(\/?)font[^>]*>/gi,
        normalize: /\s{2,}/g,
        videos: /\/\/(www\.)?((dailymotion|youtube|youtube-nocookie|player\.vimeo|v\.qq)\.com|(archive|upload\.wikimedia)\.org|player\.twitch\.tv)/i,
        shareElements: /(\b|_)(share|sharedaddy)(\b|_)/i,
        nextLink: /(next|weiter|continue|>([^\|]|$)|»([^\|]|$))/i,
        prevLink: /(prev|earl|old|new|<|«)/i,
        tokenize: /\W+/g,
        whitespace: /^\s*$/,
        hasContent: /\S$/,
        hashUrl: /^#.+/,
        srcsetUrl: /(\S+)(\s+[\d.]+[xw])?(\s*(?:,|$))/g,
        b64DataUrl: /^data:\s*([^\s;,]+)\s*;\s*base64\s*,/i,
        // Commas as used in Latin, Sindhi, Chinese and various other scripts.
        // see: https://en.wikipedia.org/wiki/Comma#Comma_variants
        commas: /\u002C|\u060C|\uFE50|\uFE10|\uFE11|\u2E41|\u2E34|\u2E32|\uFF0C/g,
        // See: https://schema.org/Article
        jsonLdArticleTypes: /^Article|AdvertiserContentArticle|NewsArticle|AnalysisNewsArticle|AskPublicNewsArticle|BackgroundNewsArticle|OpinionNewsArticle|ReportageNewsArticle|ReviewNewsArticle|Report|SatiricalArticle|ScholarlyArticle|MedicalScholarlyArticle|SocialMediaPosting|BlogPosting|LiveBlogPosting|DiscussionForumPosting|TechArticle|APIReference$/,
        // used to see if a node's content matches words commonly used for ad blocks or loading indicators
        adWords: /^(ad(vertising|vertisement)?|pub(licité)?|werb(ung)?|广告|Реклама|Anuncio)$/iu,
        loadingWords: /^((loading|正在加载|Загрузка|chargement|cargando)(…|\.\.\.)?)$/iu
      },
      UNLIKELY_ROLES: [
        "menu",
        "menubar",
        "complementary",
        "navigation",
        "alert",
        "alertdialog",
        "dialog"
      ],
      DIV_TO_P_ELEMS: /* @__PURE__ */ new Set([
        "BLOCKQUOTE",
        "DL",
        "DIV",
        "IMG",
        "OL",
        "P",
        "PRE",
        "TABLE",
        "UL"
      ]),
      ALTER_TO_DIV_EXCEPTIONS: ["DIV", "ARTICLE", "SECTION", "P", "OL", "UL"],
      PRESENTATIONAL_ATTRIBUTES: [
        "align",
        "background",
        "bgcolor",
        "border",
        "cellpadding",
        "cellspacing",
        "frame",
        "hspace",
        "rules",
        "style",
        "valign",
        "vspace"
      ],
      DEPRECATED_SIZE_ATTRIBUTE_ELEMS: ["TABLE", "TH", "TD", "HR", "PRE"],
      // The commented out elements qualify as phrasing content but tend to be
      // removed by readability when put into paragraphs, so we ignore them here.
      PHRASING_ELEMS: [
        // "CANVAS", "IFRAME", "SVG", "VIDEO",
        "ABBR",
        "AUDIO",
        "B",
        "BDO",
        "BR",
        "BUTTON",
        "CITE",
        "CODE",
        "DATA",
        "DATALIST",
        "DFN",
        "EM",
        "EMBED",
        "I",
        "IMG",
        "INPUT",
        "KBD",
        "LABEL",
        "MARK",
        "MATH",
        "METER",
        "NOSCRIPT",
        "OBJECT",
        "OUTPUT",
        "PROGRESS",
        "Q",
        "RUBY",
        "SAMP",
        "SCRIPT",
        "SELECT",
        "SMALL",
        "SPAN",
        "STRONG",
        "SUB",
        "SUP",
        "TEXTAREA",
        "TIME",
        "VAR",
        "WBR"
      ],
      // These are the classes that readability sets itself.
      CLASSES_TO_PRESERVE: ["page"],
      // These are the list of HTML entities that need to be escaped.
      HTML_ESCAPE_MAP: {
        lt: "<",
        gt: ">",
        amp: "&",
        quot: '"',
        apos: "'"
      },
      /**
       * Run any post-process modifications to article content as necessary.
       *
       * @param Element
       * @return void
       **/
      _postProcessContent(articleContent) {
        this._fixRelativeUris(articleContent);
        this._simplifyNestedElements(articleContent);
        if (!this._keepClasses) {
          this._cleanClasses(articleContent);
        }
      },
      /**
       * Iterates over a NodeList, calls `filterFn` for each node and removes node
       * if function returned `true`.
       *
       * If function is not passed, removes all the nodes in node list.
       *
       * @param NodeList nodeList The nodes to operate on
       * @param Function filterFn the function to use as a filter
       * @return void
       */
      _removeNodes(nodeList, filterFn) {
        if (this._docJSDOMParser && nodeList._isLiveNodeList) {
          throw new Error("Do not pass live node lists to _removeNodes");
        }
        for (var i = nodeList.length - 1; i >= 0; i--) {
          var node = nodeList[i];
          var parentNode = node.parentNode;
          if (parentNode) {
            if (!filterFn || filterFn.call(this, node, i, nodeList)) {
              parentNode.removeChild(node);
            }
          }
        }
      },
      /**
       * Iterates over a NodeList, and calls _setNodeTag for each node.
       *
       * @param NodeList nodeList The nodes to operate on
       * @param String newTagName the new tag name to use
       * @return void
       */
      _replaceNodeTags(nodeList, newTagName) {
        if (this._docJSDOMParser && nodeList._isLiveNodeList) {
          throw new Error("Do not pass live node lists to _replaceNodeTags");
        }
        for (const node of nodeList) {
          this._setNodeTag(node, newTagName);
        }
      },
      /**
       * Iterate over a NodeList, which doesn't natively fully implement the Array
       * interface.
       *
       * For convenience, the current object context is applied to the provided
       * iterate function.
       *
       * @param  NodeList nodeList The NodeList.
       * @param  Function fn       The iterate function.
       * @return void
       */
      _forEachNode(nodeList, fn) {
        Array.prototype.forEach.call(nodeList, fn, this);
      },
      /**
       * Iterate over a NodeList, and return the first node that passes
       * the supplied test function
       *
       * For convenience, the current object context is applied to the provided
       * test function.
       *
       * @param  NodeList nodeList The NodeList.
       * @param  Function fn       The test function.
       * @return void
       */
      _findNode(nodeList, fn) {
        return Array.prototype.find.call(nodeList, fn, this);
      },
      /**
       * Iterate over a NodeList, return true if any of the provided iterate
       * function calls returns true, false otherwise.
       *
       * For convenience, the current object context is applied to the
       * provided iterate function.
       *
       * @param  NodeList nodeList The NodeList.
       * @param  Function fn       The iterate function.
       * @return Boolean
       */
      _someNode(nodeList, fn) {
        return Array.prototype.some.call(nodeList, fn, this);
      },
      /**
       * Iterate over a NodeList, return true if all of the provided iterate
       * function calls return true, false otherwise.
       *
       * For convenience, the current object context is applied to the
       * provided iterate function.
       *
       * @param  NodeList nodeList The NodeList.
       * @param  Function fn       The iterate function.
       * @return Boolean
       */
      _everyNode(nodeList, fn) {
        return Array.prototype.every.call(nodeList, fn, this);
      },
      _getAllNodesWithTag(node, tagNames) {
        if (node.querySelectorAll) {
          return node.querySelectorAll(tagNames.join(","));
        }
        return [].concat.apply(
          [],
          tagNames.map(function(tag) {
            var collection = node.getElementsByTagName(tag);
            return Array.isArray(collection) ? collection : Array.from(collection);
          })
        );
      },
      /**
       * Removes the class="" attribute from every element in the given
       * subtree, except those that match CLASSES_TO_PRESERVE and
       * the classesToPreserve array from the options object.
       *
       * @param Element
       * @return void
       */
      _cleanClasses(node) {
        var classesToPreserve = this._classesToPreserve;
        var className = (node.getAttribute("class") || "").split(/\s+/).filter((cls) => classesToPreserve.includes(cls)).join(" ");
        if (className) {
          node.setAttribute("class", className);
        } else {
          node.removeAttribute("class");
        }
        for (node = node.firstElementChild; node; node = node.nextElementSibling) {
          this._cleanClasses(node);
        }
      },
      /**
       * Tests whether a string is a URL or not.
       *
       * @param {string} str The string to test
       * @return {boolean} true if str is a URL, false if not
       */
      _isUrl(str) {
        try {
          new URL(str);
          return true;
        } catch (e) {
          return false;
        }
      },
      /**
       * Converts each <a> and <img> uri in the given element to an absolute URI,
       * ignoring #ref URIs.
       *
       * @param Element
       * @return void
       */
      _fixRelativeUris(articleContent) {
        var baseURI = this._doc.baseURI;
        var documentURI = this._doc.documentURI;
        function toAbsoluteURI(uri) {
          if (baseURI == documentURI && uri.charAt(0) == "#") {
            return uri;
          }
          try {
            return new URL(uri, baseURI).href;
          } catch (ex) {
          }
          return uri;
        }
        var links = this._getAllNodesWithTag(articleContent, ["a"]);
        this._forEachNode(links, function(link) {
          var href = link.getAttribute("href");
          if (href) {
            if (href.indexOf("javascript:") === 0) {
              if (link.childNodes.length === 1 && link.childNodes[0].nodeType === this.TEXT_NODE) {
                var text2 = this._doc.createTextNode(link.textContent);
                link.parentNode.replaceChild(text2, link);
              } else {
                var container = this._doc.createElement("span");
                while (link.firstChild) {
                  container.appendChild(link.firstChild);
                }
                link.parentNode.replaceChild(container, link);
              }
            } else {
              link.setAttribute("href", toAbsoluteURI(href));
            }
          }
        });
        var medias = this._getAllNodesWithTag(articleContent, [
          "img",
          "picture",
          "figure",
          "video",
          "audio",
          "source"
        ]);
        this._forEachNode(medias, function(media) {
          var src = media.getAttribute("src");
          var poster = media.getAttribute("poster");
          var srcset = media.getAttribute("srcset");
          if (src) {
            media.setAttribute("src", toAbsoluteURI(src));
          }
          if (poster) {
            media.setAttribute("poster", toAbsoluteURI(poster));
          }
          if (srcset) {
            var newSrcset = srcset.replace(
              this.REGEXPS.srcsetUrl,
              function(_, p1, p2, p3) {
                return toAbsoluteURI(p1) + (p2 || "") + p3;
              }
            );
            media.setAttribute("srcset", newSrcset);
          }
        });
      },
      _simplifyNestedElements(articleContent) {
        var node = articleContent;
        while (node) {
          if (node.parentNode && ["DIV", "SECTION"].includes(node.tagName) && !(node.id && node.id.startsWith("readability"))) {
            if (this._isElementWithoutContent(node)) {
              node = this._removeAndGetNext(node);
              continue;
            } else if (this._hasSingleTagInsideElement(node, "DIV") || this._hasSingleTagInsideElement(node, "SECTION")) {
              var child = node.children[0];
              for (var i = 0; i < node.attributes.length; i++) {
                child.setAttributeNode(node.attributes[i].cloneNode());
              }
              node.parentNode.replaceChild(child, node);
              node = child;
              continue;
            }
          }
          node = this._getNextNode(node);
        }
      },
      /**
       * Get the article title as an H1.
       *
       * @return string
       **/
      _getArticleTitle() {
        var doc = this._doc;
        var curTitle = "";
        var origTitle = "";
        try {
          curTitle = origTitle = doc.title.trim();
          if (typeof curTitle !== "string") {
            curTitle = origTitle = this._getInnerText(
              doc.getElementsByTagName("title")[0]
            );
          }
        } catch (e) {
        }
        var titleHadHierarchicalSeparators = false;
        function wordCount(str) {
          return str.split(/\s+/).length;
        }
        if (/ [\|\-\\\/>»] /.test(curTitle)) {
          titleHadHierarchicalSeparators = / [\\\/>»] /.test(curTitle);
          let allSeparators = Array.from(origTitle.matchAll(/ [\|\-\\\/>»] /gi));
          curTitle = origTitle.substring(0, allSeparators.pop().index);
          if (wordCount(curTitle) < 3) {
            curTitle = origTitle.replace(/^[^\|\-\\\/>»]*[\|\-\\\/>»]/gi, "");
          }
        } else if (curTitle.includes(": ")) {
          var headings = this._getAllNodesWithTag(doc, ["h1", "h2"]);
          var trimmedTitle = curTitle.trim();
          var match = this._someNode(headings, function(heading) {
            return heading.textContent.trim() === trimmedTitle;
          });
          if (!match) {
            curTitle = origTitle.substring(origTitle.lastIndexOf(":") + 1);
            if (wordCount(curTitle) < 3) {
              curTitle = origTitle.substring(origTitle.indexOf(":") + 1);
            } else if (wordCount(origTitle.substr(0, origTitle.indexOf(":"))) > 5) {
              curTitle = origTitle;
            }
          }
        } else if (curTitle.length > 150 || curTitle.length < 15) {
          var hOnes = doc.getElementsByTagName("h1");
          if (hOnes.length === 1) {
            curTitle = this._getInnerText(hOnes[0]);
          }
        }
        curTitle = curTitle.trim().replace(this.REGEXPS.normalize, " ");
        var curTitleWordCount = wordCount(curTitle);
        if (curTitleWordCount <= 4 && (!titleHadHierarchicalSeparators || curTitleWordCount != wordCount(origTitle.replace(/[\|\-\\\/>»]+/g, "")) - 1)) {
          curTitle = origTitle;
        }
        return curTitle;
      },
      /**
       * Prepare the HTML document for readability to scrape it.
       * This includes things like stripping javascript, CSS, and handling terrible markup.
       *
       * @return void
       **/
      _prepDocument() {
        var doc = this._doc;
        this._removeNodes(this._getAllNodesWithTag(doc, ["style"]));
        if (doc.body) {
          this._replaceBrs(doc.body);
        }
        this._replaceNodeTags(this._getAllNodesWithTag(doc, ["font"]), "SPAN");
      },
      /**
       * Finds the next node, starting from the given node, and ignoring
       * whitespace in between. If the given node is an element, the same node is
       * returned.
       */
      _nextNode(node) {
        var next = node;
        while (next && next.nodeType != this.ELEMENT_NODE && this.REGEXPS.whitespace.test(next.textContent)) {
          next = next.nextSibling;
        }
        return next;
      },
      /**
       * Replaces 2 or more successive <br> elements with a single <p>.
       * Whitespace between <br> elements are ignored. For example:
       *   <div>foo<br>bar<br> <br><br>abc</div>
       * will become:
       *   <div>foo<br>bar<p>abc</p></div>
       */
      _replaceBrs(elem) {
        this._forEachNode(this._getAllNodesWithTag(elem, ["br"]), function(br) {
          var next = br.nextSibling;
          var replaced = false;
          while ((next = this._nextNode(next)) && next.tagName == "BR") {
            replaced = true;
            var brSibling = next.nextSibling;
            next.remove();
            next = brSibling;
          }
          if (replaced) {
            var p = this._doc.createElement("p");
            br.parentNode.replaceChild(p, br);
            next = p.nextSibling;
            while (next) {
              if (next.tagName == "BR") {
                var nextElem = this._nextNode(next.nextSibling);
                if (nextElem && nextElem.tagName == "BR") {
                  break;
                }
              }
              if (!this._isPhrasingContent(next)) {
                break;
              }
              var sibling = next.nextSibling;
              p.appendChild(next);
              next = sibling;
            }
            while (p.lastChild && this._isWhitespace(p.lastChild)) {
              p.lastChild.remove();
            }
            if (p.parentNode.tagName === "P") {
              this._setNodeTag(p.parentNode, "DIV");
            }
          }
        });
      },
      _setNodeTag(node, tag) {
        this.log("_setNodeTag", node, tag);
        if (this._docJSDOMParser) {
          node.localName = tag.toLowerCase();
          node.tagName = tag.toUpperCase();
          return node;
        }
        var replacement = node.ownerDocument.createElement(tag);
        while (node.firstChild) {
          replacement.appendChild(node.firstChild);
        }
        node.parentNode.replaceChild(replacement, node);
        if (node.readability) {
          replacement.readability = node.readability;
        }
        for (var i = 0; i < node.attributes.length; i++) {
          replacement.setAttributeNode(node.attributes[i].cloneNode());
        }
        return replacement;
      },
      /**
       * Prepare the article node for display. Clean out any inline styles,
       * iframes, forms, strip extraneous <p> tags, etc.
       *
       * @param Element
       * @return void
       **/
      _prepArticle(articleContent) {
        this._cleanStyles(articleContent);
        this._markDataTables(articleContent);
        this._fixLazyImages(articleContent);
        this._cleanConditionally(articleContent, "form");
        this._cleanConditionally(articleContent, "fieldset");
        this._clean(articleContent, "object");
        this._clean(articleContent, "embed");
        this._clean(articleContent, "footer");
        this._clean(articleContent, "link");
        this._clean(articleContent, "aside");
        var shareElementThreshold = this.DEFAULT_CHAR_THRESHOLD;
        this._forEachNode(articleContent.children, function(topCandidate) {
          this._cleanMatchedNodes(topCandidate, function(node, matchString) {
            return this.REGEXPS.shareElements.test(matchString) && node.textContent.length < shareElementThreshold;
          });
        });
        this._clean(articleContent, "iframe");
        this._clean(articleContent, "input");
        this._clean(articleContent, "textarea");
        this._clean(articleContent, "select");
        this._clean(articleContent, "button");
        this._cleanHeaders(articleContent);
        this._cleanConditionally(articleContent, "table");
        this._cleanConditionally(articleContent, "ul");
        this._cleanConditionally(articleContent, "div");
        this._replaceNodeTags(
          this._getAllNodesWithTag(articleContent, ["h1"]),
          "h2"
        );
        this._removeNodes(
          this._getAllNodesWithTag(articleContent, ["p"]),
          function(paragraph) {
            var contentElementCount = this._getAllNodesWithTag(paragraph, [
              "img",
              "embed",
              "object",
              "iframe"
            ]).length;
            return contentElementCount === 0 && !this._getInnerText(paragraph, false);
          }
        );
        this._forEachNode(
          this._getAllNodesWithTag(articleContent, ["br"]),
          function(br) {
            var next = this._nextNode(br.nextSibling);
            if (next && next.tagName == "P") {
              br.remove();
            }
          }
        );
        this._forEachNode(
          this._getAllNodesWithTag(articleContent, ["table"]),
          function(table) {
            var tbody = this._hasSingleTagInsideElement(table, "TBODY") ? table.firstElementChild : table;
            if (this._hasSingleTagInsideElement(tbody, "TR")) {
              var row = tbody.firstElementChild;
              if (this._hasSingleTagInsideElement(row, "TD")) {
                var cell = row.firstElementChild;
                cell = this._setNodeTag(
                  cell,
                  this._everyNode(cell.childNodes, this._isPhrasingContent) ? "P" : "DIV"
                );
                table.parentNode.replaceChild(cell, table);
              }
            }
          }
        );
      },
      /**
       * Initialize a node with the readability object. Also checks the
       * className/id for special names to add to its score.
       *
       * @param Element
       * @return void
       **/
      _initializeNode(node) {
        node.readability = { contentScore: 0 };
        switch (node.tagName) {
          case "DIV":
            node.readability.contentScore += 5;
            break;
          case "PRE":
          case "TD":
          case "BLOCKQUOTE":
            node.readability.contentScore += 3;
            break;
          case "ADDRESS":
          case "OL":
          case "UL":
          case "DL":
          case "DD":
          case "DT":
          case "LI":
          case "FORM":
            node.readability.contentScore -= 3;
            break;
          case "H1":
          case "H2":
          case "H3":
          case "H4":
          case "H5":
          case "H6":
          case "TH":
            node.readability.contentScore -= 5;
            break;
        }
        node.readability.contentScore += this._getClassWeight(node);
      },
      _removeAndGetNext(node) {
        var nextNode = this._getNextNode(node, true);
        node.remove();
        return nextNode;
      },
      /**
       * Traverse the DOM from node to node, starting at the node passed in.
       * Pass true for the second parameter to indicate this node itself
       * (and its kids) are going away, and we want the next node over.
       *
       * Calling this in a loop will traverse the DOM depth-first.
       *
       * @param {Element} node
       * @param {boolean} ignoreSelfAndKids
       * @return {Element}
       */
      _getNextNode(node, ignoreSelfAndKids) {
        if (!ignoreSelfAndKids && node.firstElementChild) {
          return node.firstElementChild;
        }
        if (node.nextElementSibling) {
          return node.nextElementSibling;
        }
        do {
          node = node.parentNode;
        } while (node && !node.nextElementSibling);
        return node && node.nextElementSibling;
      },
      // compares second text to first one
      // 1 = same text, 0 = completely different text
      // works the way that it splits both texts into words and then finds words that are unique in second text
      // the result is given by the lower length of unique parts
      _textSimilarity(textA, textB) {
        var tokensA = textA.toLowerCase().split(this.REGEXPS.tokenize).filter(Boolean);
        var tokensB = textB.toLowerCase().split(this.REGEXPS.tokenize).filter(Boolean);
        if (!tokensA.length || !tokensB.length) {
          return 0;
        }
        var uniqTokensB = tokensB.filter((token) => !tokensA.includes(token));
        var distanceB = uniqTokensB.join(" ").length / tokensB.join(" ").length;
        return 1 - distanceB;
      },
      /**
       * Checks whether an element node contains a valid byline
       *
       * @param node {Element}
       * @param matchString {string}
       * @return boolean
       */
      _isValidByline(node, matchString) {
        var rel = node.getAttribute("rel");
        var itemprop = node.getAttribute("itemprop");
        var bylineLength = node.textContent.trim().length;
        return (rel === "author" || itemprop && itemprop.includes("author") || this.REGEXPS.byline.test(matchString)) && !!bylineLength && bylineLength < 100;
      },
      _getNodeAncestors(node, maxDepth) {
        maxDepth = maxDepth || 0;
        var i = 0, ancestors = [];
        while (node.parentNode) {
          ancestors.push(node.parentNode);
          if (maxDepth && ++i === maxDepth) {
            break;
          }
          node = node.parentNode;
        }
        return ancestors;
      },
      /***
       * grabArticle - Using a variety of metrics (content score, classname, element types), find the content that is
       *         most likely to be the stuff a user wants to read. Then return it wrapped up in a div.
       *
       * @param page a document to run upon. Needs to be a full document, complete with body.
       * @return Element
       **/
      /* eslint-disable-next-line complexity */
      _grabArticle(page) {
        this.log("**** grabArticle ****");
        var doc = this._doc;
        var isPaging = page !== null;
        page = page ? page : this._doc.body;
        if (!page) {
          this.log("No body found in document. Abort.");
          return null;
        }
        var pageCacheHtml = page.innerHTML;
        while (true) {
          this.log("Starting grabArticle loop");
          var stripUnlikelyCandidates = this._flagIsActive(
            this.FLAG_STRIP_UNLIKELYS
          );
          var elementsToScore = [];
          var node = this._doc.documentElement;
          let shouldRemoveTitleHeader = true;
          while (node) {
            if (node.tagName === "HTML") {
              this._articleLang = node.getAttribute("lang");
            }
            var matchString = node.className + " " + node.id;
            if (!this._isProbablyVisible(node)) {
              this.log("Removing hidden node - " + matchString);
              node = this._removeAndGetNext(node);
              continue;
            }
            if (node.getAttribute("aria-modal") == "true" && node.getAttribute("role") == "dialog") {
              node = this._removeAndGetNext(node);
              continue;
            }
            if (!this._articleByline && !this._metadata.byline && this._isValidByline(node, matchString)) {
              var endOfSearchMarkerNode = this._getNextNode(node, true);
              var next = this._getNextNode(node);
              var itemPropNameNode = null;
              while (next && next != endOfSearchMarkerNode) {
                var itemprop = next.getAttribute("itemprop");
                if (itemprop && itemprop.includes("name")) {
                  itemPropNameNode = next;
                  break;
                } else {
                  next = this._getNextNode(next);
                }
              }
              this._articleByline = (itemPropNameNode != null ? itemPropNameNode : node).textContent.trim();
              node = this._removeAndGetNext(node);
              continue;
            }
            if (shouldRemoveTitleHeader && this._headerDuplicatesTitle(node)) {
              this.log(
                "Removing header: ",
                node.textContent.trim(),
                this._articleTitle.trim()
              );
              shouldRemoveTitleHeader = false;
              node = this._removeAndGetNext(node);
              continue;
            }
            if (stripUnlikelyCandidates) {
              if (this.REGEXPS.unlikelyCandidates.test(matchString) && !this.REGEXPS.okMaybeItsACandidate.test(matchString) && !this._hasAncestorTag(node, "table") && !this._hasAncestorTag(node, "code") && node.tagName !== "BODY" && node.tagName !== "A") {
                this.log("Removing unlikely candidate - " + matchString);
                node = this._removeAndGetNext(node);
                continue;
              }
              if (this.UNLIKELY_ROLES.includes(node.getAttribute("role"))) {
                this.log(
                  "Removing content with role " + node.getAttribute("role") + " - " + matchString
                );
                node = this._removeAndGetNext(node);
                continue;
              }
            }
            if ((node.tagName === "DIV" || node.tagName === "SECTION" || node.tagName === "HEADER" || node.tagName === "H1" || node.tagName === "H2" || node.tagName === "H3" || node.tagName === "H4" || node.tagName === "H5" || node.tagName === "H6") && this._isElementWithoutContent(node)) {
              node = this._removeAndGetNext(node);
              continue;
            }
            if (this.DEFAULT_TAGS_TO_SCORE.includes(node.tagName)) {
              elementsToScore.push(node);
            }
            if (node.tagName === "DIV") {
              var p = null;
              var childNode = node.firstChild;
              while (childNode) {
                var nextSibling = childNode.nextSibling;
                if (this._isPhrasingContent(childNode)) {
                  if (p !== null) {
                    p.appendChild(childNode);
                  } else if (!this._isWhitespace(childNode)) {
                    p = doc.createElement("p");
                    node.replaceChild(p, childNode);
                    p.appendChild(childNode);
                  }
                } else if (p !== null) {
                  while (p.lastChild && this._isWhitespace(p.lastChild)) {
                    p.lastChild.remove();
                  }
                  p = null;
                }
                childNode = nextSibling;
              }
              if (this._hasSingleTagInsideElement(node, "P") && this._getLinkDensity(node) < 0.25) {
                var newNode = node.children[0];
                node.parentNode.replaceChild(newNode, node);
                node = newNode;
                elementsToScore.push(node);
              } else if (!this._hasChildBlockElement(node)) {
                node = this._setNodeTag(node, "P");
                elementsToScore.push(node);
              }
            }
            node = this._getNextNode(node);
          }
          var candidates = [];
          this._forEachNode(elementsToScore, function(elementToScore) {
            if (!elementToScore.parentNode || typeof elementToScore.parentNode.tagName === "undefined") {
              return;
            }
            var innerText = this._getInnerText(elementToScore);
            if (innerText.length < 25) {
              return;
            }
            var ancestors2 = this._getNodeAncestors(elementToScore, 5);
            if (ancestors2.length === 0) {
              return;
            }
            var contentScore = 0;
            contentScore += 1;
            contentScore += innerText.split(this.REGEXPS.commas).length;
            contentScore += Math.min(Math.floor(innerText.length / 100), 3);
            this._forEachNode(ancestors2, function(ancestor, level) {
              if (!ancestor.tagName || !ancestor.parentNode || typeof ancestor.parentNode.tagName === "undefined") {
                return;
              }
              if (typeof ancestor.readability === "undefined") {
                this._initializeNode(ancestor);
                candidates.push(ancestor);
              }
              if (level === 0) {
                var scoreDivider = 1;
              } else if (level === 1) {
                scoreDivider = 2;
              } else {
                scoreDivider = level * 3;
              }
              ancestor.readability.contentScore += contentScore / scoreDivider;
            });
          });
          var topCandidates = [];
          for (var c = 0, cl = candidates.length; c < cl; c += 1) {
            var candidate = candidates[c];
            var candidateScore = candidate.readability.contentScore * (1 - this._getLinkDensity(candidate));
            candidate.readability.contentScore = candidateScore;
            this.log("Candidate:", candidate, "with score " + candidateScore);
            for (var t = 0; t < this._nbTopCandidates; t++) {
              var aTopCandidate = topCandidates[t];
              if (!aTopCandidate || candidateScore > aTopCandidate.readability.contentScore) {
                topCandidates.splice(t, 0, candidate);
                if (topCandidates.length > this._nbTopCandidates) {
                  topCandidates.pop();
                }
                break;
              }
            }
          }
          var topCandidate = topCandidates[0] || null;
          var neededToCreateTopCandidate = false;
          var parentOfTopCandidate;
          if (topCandidate === null || topCandidate.tagName === "BODY") {
            topCandidate = doc.createElement("DIV");
            neededToCreateTopCandidate = true;
            while (page.firstChild) {
              this.log("Moving child out:", page.firstChild);
              topCandidate.appendChild(page.firstChild);
            }
            page.appendChild(topCandidate);
            this._initializeNode(topCandidate);
          } else if (topCandidate) {
            var alternativeCandidateAncestors = [];
            for (var i = 1; i < topCandidates.length; i++) {
              if (topCandidates[i].readability.contentScore / topCandidate.readability.contentScore >= 0.75) {
                alternativeCandidateAncestors.push(
                  this._getNodeAncestors(topCandidates[i])
                );
              }
            }
            var MINIMUM_TOPCANDIDATES = 3;
            if (alternativeCandidateAncestors.length >= MINIMUM_TOPCANDIDATES) {
              parentOfTopCandidate = topCandidate.parentNode;
              while (parentOfTopCandidate.tagName !== "BODY") {
                var listsContainingThisAncestor = 0;
                for (var ancestorIndex = 0; ancestorIndex < alternativeCandidateAncestors.length && listsContainingThisAncestor < MINIMUM_TOPCANDIDATES; ancestorIndex++) {
                  listsContainingThisAncestor += Number(
                    alternativeCandidateAncestors[ancestorIndex].includes(
                      parentOfTopCandidate
                    )
                  );
                }
                if (listsContainingThisAncestor >= MINIMUM_TOPCANDIDATES) {
                  topCandidate = parentOfTopCandidate;
                  break;
                }
                parentOfTopCandidate = parentOfTopCandidate.parentNode;
              }
            }
            if (!topCandidate.readability) {
              this._initializeNode(topCandidate);
            }
            parentOfTopCandidate = topCandidate.parentNode;
            var lastScore = topCandidate.readability.contentScore;
            var scoreThreshold = lastScore / 3;
            while (parentOfTopCandidate.tagName !== "BODY") {
              if (!parentOfTopCandidate.readability) {
                parentOfTopCandidate = parentOfTopCandidate.parentNode;
                continue;
              }
              var parentScore = parentOfTopCandidate.readability.contentScore;
              if (parentScore < scoreThreshold) {
                break;
              }
              if (parentScore > lastScore) {
                topCandidate = parentOfTopCandidate;
                break;
              }
              lastScore = parentOfTopCandidate.readability.contentScore;
              parentOfTopCandidate = parentOfTopCandidate.parentNode;
            }
            parentOfTopCandidate = topCandidate.parentNode;
            while (parentOfTopCandidate.tagName != "BODY" && parentOfTopCandidate.children.length == 1) {
              topCandidate = parentOfTopCandidate;
              parentOfTopCandidate = topCandidate.parentNode;
            }
            if (!topCandidate.readability) {
              this._initializeNode(topCandidate);
            }
          }
          var articleContent = doc.createElement("DIV");
          if (isPaging) {
            articleContent.id = "readability-content";
          }
          var siblingScoreThreshold = Math.max(
            10,
            topCandidate.readability.contentScore * 0.2
          );
          parentOfTopCandidate = topCandidate.parentNode;
          var siblings = parentOfTopCandidate.children;
          for (var s = 0, sl = siblings.length; s < sl; s++) {
            var sibling = siblings[s];
            var append = false;
            this.log(
              "Looking at sibling node:",
              sibling,
              sibling.readability ? "with score " + sibling.readability.contentScore : ""
            );
            this.log(
              "Sibling has score",
              sibling.readability ? sibling.readability.contentScore : "Unknown"
            );
            if (sibling === topCandidate) {
              append = true;
            } else {
              var contentBonus = 0;
              if (sibling.className === topCandidate.className && topCandidate.className !== "") {
                contentBonus += topCandidate.readability.contentScore * 0.2;
              }
              if (sibling.readability && sibling.readability.contentScore + contentBonus >= siblingScoreThreshold) {
                append = true;
              } else if (sibling.nodeName === "P") {
                var linkDensity = this._getLinkDensity(sibling);
                var nodeContent = this._getInnerText(sibling);
                var nodeLength = nodeContent.length;
                if (nodeLength > 80 && linkDensity < 0.25) {
                  append = true;
                } else if (nodeLength < 80 && nodeLength > 0 && linkDensity === 0 && nodeContent.search(/\.( |$)/) !== -1) {
                  append = true;
                }
              }
            }
            if (append) {
              this.log("Appending node:", sibling);
              if (!this.ALTER_TO_DIV_EXCEPTIONS.includes(sibling.nodeName)) {
                this.log("Altering sibling:", sibling, "to div.");
                sibling = this._setNodeTag(sibling, "DIV");
              }
              articleContent.appendChild(sibling);
              siblings = parentOfTopCandidate.children;
              s -= 1;
              sl -= 1;
            }
          }
          if (this._debug) {
            this.log("Article content pre-prep: " + articleContent.innerHTML);
          }
          this._prepArticle(articleContent);
          if (this._debug) {
            this.log("Article content post-prep: " + articleContent.innerHTML);
          }
          if (neededToCreateTopCandidate) {
            topCandidate.id = "readability-page-1";
            topCandidate.className = "page";
          } else {
            var div = doc.createElement("DIV");
            div.id = "readability-page-1";
            div.className = "page";
            while (articleContent.firstChild) {
              div.appendChild(articleContent.firstChild);
            }
            articleContent.appendChild(div);
          }
          if (this._debug) {
            this.log("Article content after paging: " + articleContent.innerHTML);
          }
          var parseSuccessful = true;
          var textLength = this._getInnerText(articleContent, true).length;
          if (textLength < this._charThreshold) {
            parseSuccessful = false;
            page.innerHTML = pageCacheHtml;
            this._attempts.push({
              articleContent,
              textLength
            });
            if (this._flagIsActive(this.FLAG_STRIP_UNLIKELYS)) {
              this._removeFlag(this.FLAG_STRIP_UNLIKELYS);
            } else if (this._flagIsActive(this.FLAG_WEIGHT_CLASSES)) {
              this._removeFlag(this.FLAG_WEIGHT_CLASSES);
            } else if (this._flagIsActive(this.FLAG_CLEAN_CONDITIONALLY)) {
              this._removeFlag(this.FLAG_CLEAN_CONDITIONALLY);
            } else {
              this._attempts.sort(function(a, b) {
                return b.textLength - a.textLength;
              });
              if (!this._attempts[0].textLength) {
                return null;
              }
              articleContent = this._attempts[0].articleContent;
              parseSuccessful = true;
            }
          }
          if (parseSuccessful) {
            var ancestors = [parentOfTopCandidate, topCandidate].concat(
              this._getNodeAncestors(parentOfTopCandidate)
            );
            this._someNode(ancestors, function(ancestor) {
              if (!ancestor.tagName) {
                return false;
              }
              var articleDir = ancestor.getAttribute("dir");
              if (articleDir) {
                this._articleDir = articleDir;
                return true;
              }
              return false;
            });
            return articleContent;
          }
        }
      },
      /**
       * Converts some of the common HTML entities in string to their corresponding characters.
       *
       * @param str {string} - a string to unescape.
       * @return string without HTML entity.
       */
      _unescapeHtmlEntities(str) {
        if (!str) {
          return str;
        }
        var htmlEscapeMap = this.HTML_ESCAPE_MAP;
        return str.replace(/&(quot|amp|apos|lt|gt);/g, function(_, tag) {
          return htmlEscapeMap[tag];
        }).replace(/&#(?:x([0-9a-f]+)|([0-9]+));/gi, function(_, hex, numStr) {
          var num = parseInt(hex || numStr, hex ? 16 : 10);
          if (num == 0 || num > 1114111 || num >= 55296 && num <= 57343) {
            num = 65533;
          }
          return String.fromCodePoint(num);
        });
      },
      /**
       * Try to extract metadata from JSON-LD object.
       * For now, only Schema.org objects of type Article or its subtypes are supported.
       * @return Object with any metadata that could be extracted (possibly none)
       */
      _getJSONLD(doc) {
        var scripts = this._getAllNodesWithTag(doc, ["script"]);
        var metadata;
        this._forEachNode(scripts, function(jsonLdElement) {
          if (!metadata && jsonLdElement.getAttribute("type") === "application/ld+json") {
            try {
              var content = jsonLdElement.textContent.replace(
                /^\s*<!\[CDATA\[|\]\]>\s*$/g,
                ""
              );
              var parsed = JSON.parse(content);
              if (Array.isArray(parsed)) {
                parsed = parsed.find((it) => {
                  return it["@type"] && it["@type"].match(this.REGEXPS.jsonLdArticleTypes);
                });
                if (!parsed) {
                  return;
                }
              }
              var schemaDotOrgRegex = /^https?\:\/\/schema\.org\/?$/;
              var matches = typeof parsed["@context"] === "string" && parsed["@context"].match(schemaDotOrgRegex) || typeof parsed["@context"] === "object" && typeof parsed["@context"]["@vocab"] == "string" && parsed["@context"]["@vocab"].match(schemaDotOrgRegex);
              if (!matches) {
                return;
              }
              if (!parsed["@type"] && Array.isArray(parsed["@graph"])) {
                parsed = parsed["@graph"].find((it) => {
                  return (it["@type"] || "").match(this.REGEXPS.jsonLdArticleTypes);
                });
              }
              if (!parsed || !parsed["@type"] || !parsed["@type"].match(this.REGEXPS.jsonLdArticleTypes)) {
                return;
              }
              metadata = {};
              if (typeof parsed.name === "string" && typeof parsed.headline === "string" && parsed.name !== parsed.headline) {
                var title = this._getArticleTitle();
                var nameMatches = this._textSimilarity(parsed.name, title) > 0.75;
                var headlineMatches = this._textSimilarity(parsed.headline, title) > 0.75;
                if (headlineMatches && !nameMatches) {
                  metadata.title = parsed.headline;
                } else {
                  metadata.title = parsed.name;
                }
              } else if (typeof parsed.name === "string") {
                metadata.title = parsed.name.trim();
              } else if (typeof parsed.headline === "string") {
                metadata.title = parsed.headline.trim();
              }
              if (parsed.author) {
                if (typeof parsed.author.name === "string") {
                  metadata.byline = parsed.author.name.trim();
                } else if (Array.isArray(parsed.author) && parsed.author[0] && typeof parsed.author[0].name === "string") {
                  metadata.byline = parsed.author.filter(function(author) {
                    return author && typeof author.name === "string";
                  }).map(function(author) {
                    return author.name.trim();
                  }).join(", ");
                }
              }
              if (typeof parsed.description === "string") {
                metadata.excerpt = parsed.description.trim();
              }
              if (parsed.publisher && typeof parsed.publisher.name === "string") {
                metadata.siteName = parsed.publisher.name.trim();
              }
              if (typeof parsed.datePublished === "string") {
                metadata.datePublished = parsed.datePublished.trim();
              }
            } catch (err) {
              this.log(err.message);
            }
          }
        });
        return metadata ? metadata : {};
      },
      /**
       * Attempts to get excerpt and byline metadata for the article.
       *
       * @param {Object} jsonld — object containing any metadata that
       * could be extracted from JSON-LD object.
       *
       * @return Object with optional "excerpt" and "byline" properties
       */
      _getArticleMetadata(jsonld) {
        var metadata = {};
        var values = {};
        var metaElements = this._doc.getElementsByTagName("meta");
        var propertyPattern = /\s*(article|dc|dcterm|og|twitter)\s*:\s*(author|creator|description|published_time|title|site_name)\s*/gi;
        var namePattern = /^\s*(?:(dc|dcterm|og|twitter|parsely|weibo:(article|webpage))\s*[-\.:]\s*)?(author|creator|pub-date|description|title|site_name)\s*$/i;
        this._forEachNode(metaElements, function(element) {
          var elementName = element.getAttribute("name");
          var elementProperty = element.getAttribute("property");
          var content = element.getAttribute("content");
          if (!content) {
            return;
          }
          var matches = null;
          var name = null;
          if (elementProperty) {
            matches = elementProperty.match(propertyPattern);
            if (matches) {
              name = matches[0].toLowerCase().replace(/\s/g, "");
              values[name] = content.trim();
            }
          }
          if (!matches && elementName && namePattern.test(elementName)) {
            name = elementName;
            if (content) {
              name = name.toLowerCase().replace(/\s/g, "").replace(/\./g, ":");
              values[name] = content.trim();
            }
          }
        });
        metadata.title = jsonld.title || values["dc:title"] || values["dcterm:title"] || values["og:title"] || values["weibo:article:title"] || values["weibo:webpage:title"] || values.title || values["twitter:title"] || values["parsely-title"];
        if (!metadata.title) {
          metadata.title = this._getArticleTitle();
        }
        const articleAuthor = typeof values["article:author"] === "string" && !this._isUrl(values["article:author"]) ? values["article:author"] : void 0;
        metadata.byline = jsonld.byline || values["dc:creator"] || values["dcterm:creator"] || values.author || values["parsely-author"] || articleAuthor;
        metadata.excerpt = jsonld.excerpt || values["dc:description"] || values["dcterm:description"] || values["og:description"] || values["weibo:article:description"] || values["weibo:webpage:description"] || values.description || values["twitter:description"];
        metadata.siteName = jsonld.siteName || values["og:site_name"];
        metadata.publishedTime = jsonld.datePublished || values["article:published_time"] || values["parsely-pub-date"] || null;
        metadata.title = this._unescapeHtmlEntities(metadata.title);
        metadata.byline = this._unescapeHtmlEntities(metadata.byline);
        metadata.excerpt = this._unescapeHtmlEntities(metadata.excerpt);
        metadata.siteName = this._unescapeHtmlEntities(metadata.siteName);
        metadata.publishedTime = this._unescapeHtmlEntities(metadata.publishedTime);
        return metadata;
      },
      /**
       * Check if node is image, or if node contains exactly only one image
       * whether as a direct child or as its descendants.
       *
       * @param Element
       **/
      _isSingleImage(node) {
        while (node) {
          if (node.tagName === "IMG") {
            return true;
          }
          if (node.children.length !== 1 || node.textContent.trim() !== "") {
            return false;
          }
          node = node.children[0];
        }
        return false;
      },
      /**
       * Find all <noscript> that are located after <img> nodes, and which contain only one
       * <img> element. Replace the first image with the image from inside the <noscript> tag,
       * and remove the <noscript> tag. This improves the quality of the images we use on
       * some sites (e.g. Medium).
       *
       * @param Element
       **/
      _unwrapNoscriptImages(doc) {
        var imgs = Array.from(doc.getElementsByTagName("img"));
        this._forEachNode(imgs, function(img) {
          for (var i = 0; i < img.attributes.length; i++) {
            var attr = img.attributes[i];
            switch (attr.name) {
              case "src":
              case "srcset":
              case "data-src":
              case "data-srcset":
                return;
            }
            if (/\.(jpg|jpeg|png|webp)/i.test(attr.value)) {
              return;
            }
          }
          img.remove();
        });
        var noscripts = Array.from(doc.getElementsByTagName("noscript"));
        this._forEachNode(noscripts, function(noscript) {
          if (!this._isSingleImage(noscript)) {
            return;
          }
          var tmp = doc.createElement("div");
          tmp.innerHTML = noscript.innerHTML;
          var prevElement = noscript.previousElementSibling;
          if (prevElement && this._isSingleImage(prevElement)) {
            var prevImg = prevElement;
            if (prevImg.tagName !== "IMG") {
              prevImg = prevElement.getElementsByTagName("img")[0];
            }
            var newImg = tmp.getElementsByTagName("img")[0];
            for (var i = 0; i < prevImg.attributes.length; i++) {
              var attr = prevImg.attributes[i];
              if (attr.value === "") {
                continue;
              }
              if (attr.name === "src" || attr.name === "srcset" || /\.(jpg|jpeg|png|webp)/i.test(attr.value)) {
                if (newImg.getAttribute(attr.name) === attr.value) {
                  continue;
                }
                var attrName = attr.name;
                if (newImg.hasAttribute(attrName)) {
                  attrName = "data-old-" + attrName;
                }
                newImg.setAttribute(attrName, attr.value);
              }
            }
            noscript.parentNode.replaceChild(tmp.firstElementChild, prevElement);
          }
        });
      },
      /**
       * Removes script tags from the document.
       *
       * @param Element
       **/
      _removeScripts(doc) {
        this._removeNodes(this._getAllNodesWithTag(doc, ["script", "noscript"]));
      },
      /**
       * Check if this node has only whitespace and a single element with given tag
       * Returns false if the DIV node contains non-empty text nodes
       * or if it contains no element with given tag or more than 1 element.
       *
       * @param Element
       * @param string tag of child element
       **/
      _hasSingleTagInsideElement(element, tag) {
        if (element.children.length != 1 || element.children[0].tagName !== tag) {
          return false;
        }
        return !this._someNode(element.childNodes, function(node) {
          return node.nodeType === this.TEXT_NODE && this.REGEXPS.hasContent.test(node.textContent);
        });
      },
      _isElementWithoutContent(node) {
        return node.nodeType === this.ELEMENT_NODE && !node.textContent.trim().length && (!node.children.length || node.children.length == node.getElementsByTagName("br").length + node.getElementsByTagName("hr").length);
      },
      /**
       * Determine whether element has any children block level elements.
       *
       * @param Element
       */
      _hasChildBlockElement(element) {
        return this._someNode(element.childNodes, function(node) {
          return this.DIV_TO_P_ELEMS.has(node.tagName) || this._hasChildBlockElement(node);
        });
      },
      /***
       * Determine if a node qualifies as phrasing content.
       * https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Content_categories#Phrasing_content
       **/
      _isPhrasingContent(node) {
        return node.nodeType === this.TEXT_NODE || this.PHRASING_ELEMS.includes(node.tagName) || (node.tagName === "A" || node.tagName === "DEL" || node.tagName === "INS") && this._everyNode(node.childNodes, this._isPhrasingContent);
      },
      _isWhitespace(node) {
        return node.nodeType === this.TEXT_NODE && node.textContent.trim().length === 0 || node.nodeType === this.ELEMENT_NODE && node.tagName === "BR";
      },
      /**
       * Get the inner text of a node - cross browser compatibly.
       * This also strips out any excess whitespace to be found.
       *
       * @param Element
       * @param Boolean normalizeSpaces (default: true)
       * @return string
       **/
      _getInnerText(e, normalizeSpaces) {
        normalizeSpaces = typeof normalizeSpaces === "undefined" ? true : normalizeSpaces;
        var textContent = e.textContent.trim();
        if (normalizeSpaces) {
          return textContent.replace(this.REGEXPS.normalize, " ");
        }
        return textContent;
      },
      /**
       * Get the number of times a string s appears in the node e.
       *
       * @param Element
       * @param string - what to split on. Default is ","
       * @return number (integer)
       **/
      _getCharCount(e, s) {
        s = s || ",";
        return this._getInnerText(e).split(s).length - 1;
      },
      /**
       * Remove the style attribute on every e and under.
       * TODO: Test if getElementsByTagName(*) is faster.
       *
       * @param Element
       * @return void
       **/
      _cleanStyles(e) {
        if (!e || e.tagName.toLowerCase() === "svg") {
          return;
        }
        for (var i = 0; i < this.PRESENTATIONAL_ATTRIBUTES.length; i++) {
          e.removeAttribute(this.PRESENTATIONAL_ATTRIBUTES[i]);
        }
        if (this.DEPRECATED_SIZE_ATTRIBUTE_ELEMS.includes(e.tagName)) {
          e.removeAttribute("width");
          e.removeAttribute("height");
        }
        var cur = e.firstElementChild;
        while (cur !== null) {
          this._cleanStyles(cur);
          cur = cur.nextElementSibling;
        }
      },
      /**
       * Get the density of links as a percentage of the content
       * This is the amount of text that is inside a link divided by the total text in the node.
       *
       * @param Element
       * @return number (float)
       **/
      _getLinkDensity(element) {
        var textLength = this._getInnerText(element).length;
        if (textLength === 0) {
          return 0;
        }
        var linkLength = 0;
        this._forEachNode(element.getElementsByTagName("a"), function(linkNode) {
          var href = linkNode.getAttribute("href");
          var coefficient = href && this.REGEXPS.hashUrl.test(href) ? 0.3 : 1;
          linkLength += this._getInnerText(linkNode).length * coefficient;
        });
        return linkLength / textLength;
      },
      /**
       * Get an elements class/id weight. Uses regular expressions to tell if this
       * element looks good or bad.
       *
       * @param Element
       * @return number (Integer)
       **/
      _getClassWeight(e) {
        if (!this._flagIsActive(this.FLAG_WEIGHT_CLASSES)) {
          return 0;
        }
        var weight = 0;
        if (typeof e.className === "string" && e.className !== "") {
          if (this.REGEXPS.negative.test(e.className)) {
            weight -= 25;
          }
          if (this.REGEXPS.positive.test(e.className)) {
            weight += 25;
          }
        }
        if (typeof e.id === "string" && e.id !== "") {
          if (this.REGEXPS.negative.test(e.id)) {
            weight -= 25;
          }
          if (this.REGEXPS.positive.test(e.id)) {
            weight += 25;
          }
        }
        return weight;
      },
      /**
       * Clean a node of all elements of type "tag".
       * (Unless it's a youtube/vimeo video. People love movies.)
       *
       * @param Element
       * @param string tag to clean
       * @return void
       **/
      _clean(e, tag) {
        var isEmbed = ["object", "embed", "iframe"].includes(tag);
        this._removeNodes(this._getAllNodesWithTag(e, [tag]), function(element) {
          if (isEmbed) {
            for (var i = 0; i < element.attributes.length; i++) {
              if (this._allowedVideoRegex.test(element.attributes[i].value)) {
                return false;
              }
            }
            if (element.tagName === "object" && this._allowedVideoRegex.test(element.innerHTML)) {
              return false;
            }
          }
          return true;
        });
      },
      /**
       * Check if a given node has one of its ancestor tag name matching the
       * provided one.
       * @param  HTMLElement node
       * @param  String      tagName
       * @param  Number      maxDepth
       * @param  Function    filterFn a filter to invoke to determine whether this node 'counts'
       * @return Boolean
       */
      _hasAncestorTag(node, tagName, maxDepth, filterFn) {
        maxDepth = maxDepth || 3;
        tagName = tagName.toUpperCase();
        var depth = 0;
        while (node.parentNode) {
          if (maxDepth > 0 && depth > maxDepth) {
            return false;
          }
          if (node.parentNode.tagName === tagName && (!filterFn || filterFn(node.parentNode))) {
            return true;
          }
          node = node.parentNode;
          depth++;
        }
        return false;
      },
      /**
       * Return an object indicating how many rows and columns this table has.
       */
      _getRowAndColumnCount(table) {
        var rows = 0;
        var columns = 0;
        var trs = table.getElementsByTagName("tr");
        for (var i = 0; i < trs.length; i++) {
          var rowspan = trs[i].getAttribute("rowspan") || 0;
          if (rowspan) {
            rowspan = parseInt(rowspan, 10);
          }
          rows += rowspan || 1;
          var columnsInThisRow = 0;
          var cells = trs[i].getElementsByTagName("td");
          for (var j = 0; j < cells.length; j++) {
            var colspan = cells[j].getAttribute("colspan") || 0;
            if (colspan) {
              colspan = parseInt(colspan, 10);
            }
            columnsInThisRow += colspan || 1;
          }
          columns = Math.max(columns, columnsInThisRow);
        }
        return { rows, columns };
      },
      /**
       * Look for 'data' (as opposed to 'layout') tables, for which we use
       * similar checks as
       * https://searchfox.org/mozilla-central/rev/f82d5c549f046cb64ce5602bfd894b7ae807c8f8/accessible/generic/TableAccessible.cpp#19
       */
      _markDataTables(root) {
        var tables = root.getElementsByTagName("table");
        for (var i = 0; i < tables.length; i++) {
          var table = tables[i];
          var role = table.getAttribute("role");
          if (role == "presentation") {
            table._readabilityDataTable = false;
            continue;
          }
          var datatable = table.getAttribute("datatable");
          if (datatable == "0") {
            table._readabilityDataTable = false;
            continue;
          }
          var summary = table.getAttribute("summary");
          if (summary) {
            table._readabilityDataTable = true;
            continue;
          }
          var caption = table.getElementsByTagName("caption")[0];
          if (caption && caption.childNodes.length) {
            table._readabilityDataTable = true;
            continue;
          }
          var dataTableDescendants = ["col", "colgroup", "tfoot", "thead", "th"];
          var descendantExists = function(tag) {
            return !!table.getElementsByTagName(tag)[0];
          };
          if (dataTableDescendants.some(descendantExists)) {
            this.log("Data table because found data-y descendant");
            table._readabilityDataTable = true;
            continue;
          }
          if (table.getElementsByTagName("table")[0]) {
            table._readabilityDataTable = false;
            continue;
          }
          var sizeInfo = this._getRowAndColumnCount(table);
          if (sizeInfo.columns == 1 || sizeInfo.rows == 1) {
            table._readabilityDataTable = false;
            continue;
          }
          if (sizeInfo.rows >= 10 || sizeInfo.columns > 4) {
            table._readabilityDataTable = true;
            continue;
          }
          table._readabilityDataTable = sizeInfo.rows * sizeInfo.columns > 10;
        }
      },
      /* convert images and figures that have properties like data-src into images that can be loaded without JS */
      _fixLazyImages(root) {
        this._forEachNode(
          this._getAllNodesWithTag(root, ["img", "picture", "figure"]),
          function(elem) {
            if (elem.src && this.REGEXPS.b64DataUrl.test(elem.src)) {
              var parts = this.REGEXPS.b64DataUrl.exec(elem.src);
              if (parts[1] === "image/svg+xml") {
                return;
              }
              var srcCouldBeRemoved = false;
              for (var i = 0; i < elem.attributes.length; i++) {
                var attr = elem.attributes[i];
                if (attr.name === "src") {
                  continue;
                }
                if (/\.(jpg|jpeg|png|webp)/i.test(attr.value)) {
                  srcCouldBeRemoved = true;
                  break;
                }
              }
              if (srcCouldBeRemoved) {
                var b64starts = parts[0].length;
                var b64length = elem.src.length - b64starts;
                if (b64length < 133) {
                  elem.removeAttribute("src");
                }
              }
            }
            if ((elem.src || elem.srcset && elem.srcset != "null") && !elem.className.toLowerCase().includes("lazy")) {
              return;
            }
            for (var j = 0; j < elem.attributes.length; j++) {
              attr = elem.attributes[j];
              if (attr.name === "src" || attr.name === "srcset" || attr.name === "alt") {
                continue;
              }
              var copyTo = null;
              if (/\.(jpg|jpeg|png|webp)\s+\d/.test(attr.value)) {
                copyTo = "srcset";
              } else if (/^\s*\S+\.(jpg|jpeg|png|webp)\S*\s*$/.test(attr.value)) {
                copyTo = "src";
              }
              if (copyTo) {
                if (elem.tagName === "IMG" || elem.tagName === "PICTURE") {
                  elem.setAttribute(copyTo, attr.value);
                } else if (elem.tagName === "FIGURE" && !this._getAllNodesWithTag(elem, ["img", "picture"]).length) {
                  var img = this._doc.createElement("img");
                  img.setAttribute(copyTo, attr.value);
                  elem.appendChild(img);
                }
              }
            }
          }
        );
      },
      _getTextDensity(e, tags) {
        var textLength = this._getInnerText(e, true).length;
        if (textLength === 0) {
          return 0;
        }
        var childrenLength = 0;
        var children2 = this._getAllNodesWithTag(e, tags);
        this._forEachNode(
          children2,
          (child) => childrenLength += this._getInnerText(child, true).length
        );
        return childrenLength / textLength;
      },
      /**
       * Clean an element of all tags of type "tag" if they look fishy.
       * "Fishy" is an algorithm based on content length, classnames, link density, number of images & embeds, etc.
       *
       * @return void
       **/
      _cleanConditionally(e, tag) {
        if (!this._flagIsActive(this.FLAG_CLEAN_CONDITIONALLY)) {
          return;
        }
        this._removeNodes(this._getAllNodesWithTag(e, [tag]), function(node) {
          var isDataTable = function(t) {
            return t._readabilityDataTable;
          };
          var isList = tag === "ul" || tag === "ol";
          if (!isList) {
            var listLength = 0;
            var listNodes = this._getAllNodesWithTag(node, ["ul", "ol"]);
            this._forEachNode(
              listNodes,
              (list) => listLength += this._getInnerText(list).length
            );
            isList = listLength / this._getInnerText(node).length > 0.9;
          }
          if (tag === "table" && isDataTable(node)) {
            return false;
          }
          if (this._hasAncestorTag(node, "table", -1, isDataTable)) {
            return false;
          }
          if (this._hasAncestorTag(node, "code")) {
            return false;
          }
          if ([...node.getElementsByTagName("table")].some(
            (tbl) => tbl._readabilityDataTable
          )) {
            return false;
          }
          var weight = this._getClassWeight(node);
          this.log("Cleaning Conditionally", node);
          var contentScore = 0;
          if (weight + contentScore < 0) {
            return true;
          }
          if (this._getCharCount(node, ",") < 10) {
            var p = node.getElementsByTagName("p").length;
            var img = node.getElementsByTagName("img").length;
            var li = node.getElementsByTagName("li").length - 100;
            var input = node.getElementsByTagName("input").length;
            var headingDensity = this._getTextDensity(node, [
              "h1",
              "h2",
              "h3",
              "h4",
              "h5",
              "h6"
            ]);
            var embedCount = 0;
            var embeds = this._getAllNodesWithTag(node, [
              "object",
              "embed",
              "iframe"
            ]);
            for (var i = 0; i < embeds.length; i++) {
              for (var j = 0; j < embeds[i].attributes.length; j++) {
                if (this._allowedVideoRegex.test(embeds[i].attributes[j].value)) {
                  return false;
                }
              }
              if (embeds[i].tagName === "object" && this._allowedVideoRegex.test(embeds[i].innerHTML)) {
                return false;
              }
              embedCount++;
            }
            var innerText = this._getInnerText(node);
            if (this.REGEXPS.adWords.test(innerText) || this.REGEXPS.loadingWords.test(innerText)) {
              return true;
            }
            var contentLength = innerText.length;
            var linkDensity = this._getLinkDensity(node);
            var textishTags = ["SPAN", "LI", "TD"].concat(
              Array.from(this.DIV_TO_P_ELEMS)
            );
            var textDensity = this._getTextDensity(node, textishTags);
            var isFigureChild = this._hasAncestorTag(node, "figure");
            const shouldRemoveNode = () => {
              const errs = [];
              if (!isFigureChild && img > 1 && p / img < 0.5) {
                errs.push(`Bad p to img ratio (img=${img}, p=${p})`);
              }
              if (!isList && li > p) {
                errs.push(`Too many li's outside of a list. (li=${li} > p=${p})`);
              }
              if (input > Math.floor(p / 3)) {
                errs.push(`Too many inputs per p. (input=${input}, p=${p})`);
              }
              if (!isList && !isFigureChild && headingDensity < 0.9 && contentLength < 25 && (img === 0 || img > 2) && linkDensity > 0) {
                errs.push(
                  `Suspiciously short. (headingDensity=${headingDensity}, img=${img}, linkDensity=${linkDensity})`
                );
              }
              if (!isList && weight < 25 && linkDensity > 0.2 + this._linkDensityModifier) {
                errs.push(
                  `Low weight and a little linky. (linkDensity=${linkDensity})`
                );
              }
              if (weight >= 25 && linkDensity > 0.5 + this._linkDensityModifier) {
                errs.push(
                  `High weight and mostly links. (linkDensity=${linkDensity})`
                );
              }
              if (embedCount === 1 && contentLength < 75 || embedCount > 1) {
                errs.push(
                  `Suspicious embed. (embedCount=${embedCount}, contentLength=${contentLength})`
                );
              }
              if (img === 0 && textDensity === 0) {
                errs.push(
                  `No useful content. (img=${img}, textDensity=${textDensity})`
                );
              }
              if (errs.length) {
                this.log("Checks failed", errs);
                return true;
              }
              return false;
            };
            var haveToRemove = shouldRemoveNode();
            if (isList && haveToRemove) {
              for (var x = 0; x < node.children.length; x++) {
                let child = node.children[x];
                if (child.children.length > 1) {
                  return haveToRemove;
                }
              }
              let li_count = node.getElementsByTagName("li").length;
              if (img == li_count) {
                return false;
              }
            }
            return haveToRemove;
          }
          return false;
        });
      },
      /**
       * Clean out elements that match the specified conditions
       *
       * @param Element
       * @param Function determines whether a node should be removed
       * @return void
       **/
      _cleanMatchedNodes(e, filter) {
        var endOfSearchMarkerNode = this._getNextNode(e, true);
        var next = this._getNextNode(e);
        while (next && next != endOfSearchMarkerNode) {
          if (filter.call(this, next, next.className + " " + next.id)) {
            next = this._removeAndGetNext(next);
          } else {
            next = this._getNextNode(next);
          }
        }
      },
      /**
       * Clean out spurious headers from an Element.
       *
       * @param Element
       * @return void
       **/
      _cleanHeaders(e) {
        let headingNodes = this._getAllNodesWithTag(e, ["h1", "h2"]);
        this._removeNodes(headingNodes, function(node) {
          let shouldRemove = this._getClassWeight(node) < 0;
          if (shouldRemove) {
            this.log("Removing header with low class weight:", node);
          }
          return shouldRemove;
        });
      },
      /**
       * Check if this node is an H1 or H2 element whose content is mostly
       * the same as the article title.
       *
       * @param Element  the node to check.
       * @return boolean indicating whether this is a title-like header.
       */
      _headerDuplicatesTitle(node) {
        if (node.tagName != "H1" && node.tagName != "H2") {
          return false;
        }
        var heading = this._getInnerText(node, false);
        this.log("Evaluating similarity of header:", heading, this._articleTitle);
        return this._textSimilarity(this._articleTitle, heading) > 0.75;
      },
      _flagIsActive(flag) {
        return (this._flags & flag) > 0;
      },
      _removeFlag(flag) {
        this._flags = this._flags & ~flag;
      },
      _isProbablyVisible(node) {
        return (!node.style || node.style.display != "none") && (!node.style || node.style.visibility != "hidden") && !node.hasAttribute("hidden") && //check for "fallback-image" so that wikimedia math images are displayed
        (!node.hasAttribute("aria-hidden") || node.getAttribute("aria-hidden") != "true" || node.className && node.className.includes && node.className.includes("fallback-image"));
      },
      /**
       * Runs readability.
       *
       * Workflow:
       *  1. Prep the document by removing script tags, css, etc.
       *  2. Build readability's DOM tree.
       *  3. Grab the article content from the current dom tree.
       *  4. Replace the current DOM tree with the new one.
       *  5. Read peacefully.
       *
       * @return void
       **/
      parse() {
        if (this._maxElemsToParse > 0) {
          var numTags = this._doc.getElementsByTagName("*").length;
          if (numTags > this._maxElemsToParse) {
            throw new Error(
              "Aborting parsing document; " + numTags + " elements found"
            );
          }
        }
        this._unwrapNoscriptImages(this._doc);
        var jsonLd = this._disableJSONLD ? {} : this._getJSONLD(this._doc);
        this._removeScripts(this._doc);
        this._prepDocument();
        var metadata = this._getArticleMetadata(jsonLd);
        this._metadata = metadata;
        this._articleTitle = metadata.title;
        var articleContent = this._grabArticle();
        if (!articleContent) {
          return null;
        }
        this.log("Grabbed: " + articleContent.innerHTML);
        this._postProcessContent(articleContent);
        if (!metadata.excerpt) {
          var paragraphs = articleContent.getElementsByTagName("p");
          if (paragraphs.length) {
            metadata.excerpt = paragraphs[0].textContent.trim();
          }
        }
        var textContent = articleContent.textContent;
        return {
          title: this._articleTitle,
          byline: metadata.byline || this._articleByline,
          dir: this._articleDir,
          lang: this._articleLang,
          content: this._serializer(articleContent),
          textContent,
          length: textContent.length,
          excerpt: metadata.excerpt,
          siteName: metadata.siteName || this._articleSiteName,
          publishedTime: metadata.publishedTime
        };
      }
    };
    if (typeof module2 === "object") {
      module2.exports = Readability2;
    }
  }
});

// node_modules/@mozilla/readability/Readability-readerable.js
var require_Readability_readerable = __commonJS({
  "node_modules/@mozilla/readability/Readability-readerable.js"(exports2, module2) {
    var REGEXPS = {
      // NOTE: These two regular expressions are duplicated in
      // Readability.js. Please keep both copies in sync.
      unlikelyCandidates: /-ad-|ai2html|banner|breadcrumbs|combx|comment|community|cover-wrap|disqus|extra|footer|gdpr|header|legends|menu|related|remark|replies|rss|shoutbox|sidebar|skyscraper|social|sponsor|supplemental|ad-break|agegate|pagination|pager|popup|yom-remote/i,
      okMaybeItsACandidate: /and|article|body|column|content|main|shadow/i
    };
    function isNodeVisible(node) {
      return (!node.style || node.style.display != "none") && !node.hasAttribute("hidden") && //check for "fallback-image" so that wikimedia math images are displayed
      (!node.hasAttribute("aria-hidden") || node.getAttribute("aria-hidden") != "true" || node.className && node.className.includes && node.className.includes("fallback-image"));
    }
    function isProbablyReaderable(doc, options = {}) {
      if (typeof options == "function") {
        options = { visibilityChecker: options };
      }
      var defaultOptions = {
        minScore: 20,
        minContentLength: 140,
        visibilityChecker: isNodeVisible
      };
      options = Object.assign(defaultOptions, options);
      var nodes = doc.querySelectorAll("p, pre, article");
      var brNodes = doc.querySelectorAll("div > br");
      if (brNodes.length) {
        var set = new Set(nodes);
        [].forEach.call(brNodes, function(node) {
          set.add(node.parentNode);
        });
        nodes = Array.from(set);
      }
      var score = 0;
      return [].some.call(nodes, function(node) {
        if (!options.visibilityChecker(node)) {
          return false;
        }
        var matchString = node.className + " " + node.id;
        if (REGEXPS.unlikelyCandidates.test(matchString) && !REGEXPS.okMaybeItsACandidate.test(matchString)) {
          return false;
        }
        if (node.matches("li p")) {
          return false;
        }
        var textContentLength = node.textContent.trim().length;
        if (textContentLength < options.minContentLength) {
          return false;
        }
        score += Math.sqrt(textContentLength - options.minContentLength);
        if (score > options.minScore) {
          return true;
        }
        return false;
      });
    }
    if (typeof module2 === "object") {
      module2.exports = isProbablyReaderable;
    }
  }
});

// node_modules/@mozilla/readability/index.js
var require_readability = __commonJS({
  "node_modules/@mozilla/readability/index.js"(exports2, module2) {
    var Readability2 = require_Readability();
    var isProbablyReaderable = require_Readability_readerable();
    module2.exports = {
      Readability: Readability2,
      isProbablyReaderable
    };
  }
});

// plugins/web-clipper/src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => WebClipperPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// plugins/web-clipper/src/fetch.js
var BROWSER_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";
var BLOCK_HINTS = [
  "\u5B89\u5168\u9A8C\u8BC1",
  "\u9A8C\u8BC1\u7801",
  "\u8BF7\u767B\u5F55",
  "\u767B\u5F55\u540E\u67E5\u770B",
  "\u73AF\u5883\u5F02\u5E38",
  "\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41",
  "404 Not Found",
  "\u9875\u9762\u4E0D\u5B58\u5728",
  "Just a moment",
  "Enable JavaScript",
  "Access denied",
  "captcha"
];
function looksBlocked(text2, status) {
  if (!text2) return true;
  if (status === 401 || status === 403 || status === 429) return true;
  const cleaned = String(text2).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const titleM = cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleM ? titleM[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
  const bodyText = cleaned.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const isShort = bodyText.length < 800;
  if (isShort && /(安全验证|访问验证|请输入验证码|Just a moment|Attention Required|Access denied|页面不存在|404|Error|登录)/i.test(title)) {
    return true;
  }
  if (isShort && BLOCK_HINTS.some((h) => bodyText.includes(h))) return true;
  return false;
}
function detectSite(url) {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch (e) {
    return "generic";
  }
  if (host.includes("zhihu.com")) return "zhihu";
  if (host.includes("mp.weixin.qq.com")) return "wechat";
  if (host.includes("csdn.net")) return "csdn";
  if (host.includes("juejin.cn")) return "juejin";
  if (host === "www.v2ex.com" || host === "v2ex.com") return "v2ex";
  if (host.includes("tieba.baidu.com")) return "tieba";
  if (host.includes("jianshu.com")) return "jianshu";
  if (host.includes("cnblogs.com")) return "cnblogs";
  if (host.includes("sspai.com")) return "sspai";
  if (host.includes("reddit.com")) return "reddit";
  if (host.includes("news.ycombinator.com")) return "hn";
  if (host.includes("discourse")) return "discourse";
  if (host.includes("medium.com")) return "medium";
  if (host.includes("substack.com")) return "substack";
  if (host.includes("github.com")) return "github";
  if (host.includes("bilibili.com")) return "bilibili";
  if (host.includes("douban.com")) return "douban";
  return "generic";
}
function headerOf(headers, name) {
  if (!headers) return "";
  const lower = name.toLowerCase();
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() === lower) return headers[k];
  }
  return "";
}
function decodeBody(res) {
  const ct = String(headerOf(res.headers, "content-type") || "");
  const buf = res.arrayBuffer;
  if (!buf || buf.byteLength === 0) return res.text || "";
  let charset = (ct.match(/charset=["']?([\w-]+)/i) || [])[1] || "";
  if (!charset) {
    const peek = new TextDecoder("utf-8").decode(buf.slice(0, 4096));
    const meta = peek.match(/<meta[^>]+charset=["']?([\w-]+)/i);
    if (meta) charset = meta[1];
  }
  if (charset && !/utf-8|utf8/i.test(charset)) {
    try {
      return new TextDecoder(charset.toLowerCase()).decode(buf);
    } catch (e) {
    }
  }
  try {
    return new TextDecoder("utf-8").decode(buf);
  } catch (e) {
    return res.text || "";
  }
}
async function fetchDirect(requestUrl2, url, settings) {
  const res = await requestUrl2({
    url,
    method: "GET",
    headers: {
      "User-Agent": settings.userAgent || BROWSER_UA,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
      "Cache-Control": "no-cache"
    },
    throw: false
  });
  return {
    ok: res.status >= 200 && res.status < 400,
    status: res.status,
    text: decodeBody(res),
    url,
    contentType: String(headerOf(res.headers, "content-type") || "")
  };
}
async function fetchJina(requestUrl2, url, settings) {
  const res = await requestUrl2({
    url: `https://r.jina.ai/${url}`,
    method: "GET",
    headers: {
      Accept: "text/plain",
      "X-Return-Format": "markdown",
      ...settings.jinaKey ? { Authorization: `Bearer ${settings.jinaKey}` } : {}
    },
    throw: false
  });
  if (res.status >= 400) throw new Error(`Jina ${res.status}`);
  const raw = res.text || "";
  const meta = {};
  const bodyStart = raw.indexOf("Markdown Content:");
  let body = raw;
  if (bodyStart >= 0) {
    const head = raw.slice(0, bodyStart);
    for (const line of head.split("\n")) {
      const m = line.match(/^([A-Za-z ]+):\s*(.*)$/);
      if (m) meta[m[1].trim()] = m[2].trim();
    }
    body = raw.slice(bodyStart + "Markdown Content:".length).replace(/^\s*\n/, "");
  }
  return {
    ok: true,
    status: 200,
    kind: "markdown",
    text: body,
    meta: {
      title: meta["Title"] || "",
      url: meta["URL Source"] || url,
      published: meta["Published Time"] || ""
    }
  };
}
var DISCOURSE_HINT = /\/t\/(?:[^/]+)\/(\d+)/;
async function tryJsonApi(requestUrl2, url, settings, site) {
  const u = new URL(url);
  if (site === "reddit") {
    const clean = `${u.origin}${u.pathname.replace(/\/$/, "")}.json?limit=500&raw_json=1`;
    const res = await requestUrl2({
      url: clean,
      headers: { "User-Agent": settings.userAgent || BROWSER_UA, Accept: "application/json" },
      throw: false
    });
    if (res.status === 200 && res.json) return { kind: "reddit", data: res.json };
  }
  if (site === "hn") {
    const id = u.searchParams.get("id");
    if (id) {
      const res = await requestUrl2({
        url: `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
        throw: false
      });
      if (res.status === 200 && res.json) return { kind: "hn", data: res.json };
    }
  }
  const m = u.pathname.match(DISCOURSE_HINT);
  if (m && !site_isKnownSpecial(site)) {
    const jsonUrl = `${u.origin}${u.pathname.replace(/\/$/, "")}.json`;
    const res = await requestUrl2({
      url: jsonUrl,
      headers: { "User-Agent": settings.userAgent || BROWSER_UA, Accept: "application/json" },
      throw: false
    });
    if (res.status === 200 && res.json && res.json.post_stream) {
      return { kind: "discourse", data: res.json };
    }
  }
  return null;
}
function site_isKnownSpecial(site) {
  return ["zhihu", "wechat", "csdn", "juejin", "v2ex", "tieba"].includes(site);
}
async function fetchPage(requestUrl2, url, settings = {}) {
  const site = detectSite(url);
  try {
    const api = await tryJsonApi(requestUrl2, url, settings, site);
    if (api) return { ...api, via: "api", site, finalUrl: url };
  } catch (e) {
    console.warn("[\u526A\u85CF] JSON \u63A5\u53E3\u5931\u8D25\uFF0C\u7EE7\u7EED\u76F4\u8FDE", e);
  }
  let direct = null;
  try {
    direct = await fetchDirect(requestUrl2, url, settings);
  } catch (e) {
    console.warn("[\u526A\u85CF] \u76F4\u8FDE\u5931\u8D25", e);
  }
  if (direct && direct.ok && !looksBlocked(direct.text, direct.status)) {
    return { kind: "html", text: direct.text, via: "direct", site, finalUrl: url };
  }
  if (settings.useJina !== false) {
    try {
      const jina = await fetchJina(requestUrl2, url, settings);
      if (jina.text && jina.text.trim().length > 120) {
        return { ...jina, via: "jina", site, finalUrl: url };
      }
    } catch (e) {
      console.warn("[\u526A\u85CF] Jina \u5931\u8D25", e);
    }
  }
  if (direct) {
    return {
      kind: "html",
      text: direct.text,
      via: "direct",
      site,
      finalUrl: url,
      warning: direct.status === 403 || direct.status === 401 ? "\u7AD9\u70B9\u8981\u6C42\u767B\u5F55\u6216\u89E6\u53D1\u4E86\u53CD\u722C\uFF08403/401\uFF09\uFF0C\u53EF\u5728\u8BBE\u7F6E\u91CC\u5F00\u542F Jina \u515C\u5E95\uFF0C\u6216\u624B\u52A8\u590D\u5236\u6B63\u6587\u540E\u7528\u300C\u4ECE HTML \u526A\u85CF\u300D" : "\u6293\u53D6\u5230\u7684\u5185\u5BB9\u53EF\u80FD\u4E0D\u5B8C\u6574"
    };
  }
  throw new Error("\u6293\u53D6\u5931\u8D25\uFF1A\u7F51\u7EDC\u4E0D\u53EF\u8FBE\uFF0C\u4E14 Jina \u515C\u5E95\u672A\u5F00\u542F\u6216\u5931\u8D25");
}
function normalizeInputUrl(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^www\./i.test(s)) return `https://${s}`;
  return "";
}

// plugins/web-clipper/src/extract.js
var import_readability = __toESM(require_readability(), 1);

// plugins/web-clipper/src/dom.js
function parseDoc(html) {
  if (typeof DOMParser === "undefined") {
    throw new Error("\u5F53\u524D\u73AF\u5883\u6CA1\u6709 DOMParser\uFF0C\u65E0\u6CD5\u89E3\u6790\u7F51\u9875");
  }
  return new DOMParser().parseFromString(String(html || ""), "text/html");
}

// plugins/web-clipper/src/markdown.js
var SKIP = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "CANVAS", "IFRAME", "FORM", "INPUT", "BUTTON"]);
var BLOCK = /* @__PURE__ */ new Set([
  "ARTICLE",
  "SECTION",
  "DIV",
  "MAIN",
  "HEADER",
  "FOOTER",
  "ASIDE",
  "NAV",
  "FIGURE",
  "FIGCAPTION",
  "ADDRESS",
  "DETAILS",
  "SUMMARY",
  "DL",
  "DT",
  "DD"
]);
function abs(url, base) {
  if (!url) return "";
  const s = String(url).trim();
  if (/^(data:|mailto:|tel:|javascript:|#)/i.test(s)) return s;
  try {
    return new URL(s, base || "https://example.com").href;
  } catch (e) {
    return s;
  }
}
var collapse = (s) => s.replace(/[ \t\r\n\f\v]+/g, " ");
function inline(node, ctx) {
  if (node.nodeType === 3) {
    const t = collapse(node.textContent || "");
    return t;
  }
  if (node.nodeType !== 1) return "";
  const tag = node.tagName;
  if (SKIP.has(tag)) return "";
  switch (tag) {
    case "STRONG":
    case "B": {
      const t = children(node, ctx).trim();
      return t ? `**${t}**` : "";
    }
    case "EM":
    case "I": {
      const t = children(node, ctx).trim();
      return t ? `*${t}*` : "";
    }
    case "DEL":
    case "S":
    case "STRIKE": {
      const t = children(node, ctx).trim();
      return t ? `~~${t}~~` : "";
    }
    case "CODE": {
      const t = node.textContent || "";
      const fence = t.includes("`") ? "``" : "`";
      return `${fence}${t}${fence}`;
    }
    case "A": {
      const href = abs(node.getAttribute("href"), ctx.baseUrl);
      const text2 = children(node, ctx).trim() || href;
      if (!href || href === text2) return text2;
      return `[${text2}](${href})`;
    }
    case "IMG": {
      const raw = node.getAttribute("data-src") || node.getAttribute("data-actualsrc") || node.getAttribute("data-original") || node.getAttribute("src");
      const src = abs(raw, ctx.baseUrl);
      if (!src) return "";
      const alt = (node.getAttribute("alt") || "").replace(/[\[\]]/g, "");
      ctx.images.push({ url: src, alt });
      return `![${alt}](${src})`;
    }
    case "BR":
      return "\n";
    case "SUP":
      return `^${children(node, ctx)}^`;
    case "SUB":
      return `~${children(node, ctx)}~`;
    default:
      return children(node, ctx);
  }
}
function block(node, ctx) {
  const tag = node.tagName;
  if (SKIP.has(tag)) return "";
  switch (tag) {
    case "H1":
    case "H2":
    case "H3":
    case "H4":
    case "H5":
    case "H6": {
      const level = Number(tag[1]);
      const t = inlineChildren(node, ctx).trim();
      return t ? `${"#".repeat(level)} ${t}

` : "";
    }
    case "P":
    case "SUMMARY":
    case "DT": {
      const t = inlineChildren(node, ctx).trim();
      return t ? `${t}

` : "";
    }
    case "DD": {
      const t = inlineChildren(node, ctx).trim();
      return t ? `: ${t}

` : "";
    }
    case "PRE": {
      const code = node.querySelector("code") || node;
      const text2 = (code.textContent || "").replace(/\n+$/, "");
      const cls = (code.className || "") + " " + (node.className || "");
      const langM = cls.match(/language-([\w+#.-]+)/);
      const lang = langM ? langM[1] : "";
      const fence = text2.includes("```") ? "~~~~" : "```";
      return `${fence}${lang}
${text2}
${fence}

`;
    }
    case "BLOCKQUOTE": {
      const t = children(node, ctx).trim();
      if (!t) return "";
      return t.split("\n").map((l) => l.trim() ? `> ${l}` : ">").join("\n") + "\n\n";
    }
    case "UL":
    case "OL": {
      const ordered = tag === "OL";
      const start = parseInt(node.getAttribute("start") || "1", 10) || 1;
      let idx = 0;
      const items = [];
      for (const li of Array.from(node.children)) {
        if (li.tagName !== "LI") continue;
        const marker = ordered ? `${start + idx}. ` : "- ";
        items.push(renderLi(li, ctx, marker));
        idx++;
      }
      return items.length ? items.join("\n") + "\n\n" : "";
    }
    case "TABLE":
      return renderTable(node, ctx);
    case "HR":
      return "---\n\n";
    case "FIGURE": {
      const parts = [];
      const img = node.querySelector("img");
      if (img) parts.push(block(img, ctx) || inline(img, ctx));
      const cap = node.querySelector("figcaption");
      if (cap) {
        const t = inlineChildren(cap, ctx).trim();
        if (t) parts.push(`*${t}*`);
      }
      return parts.length ? parts.join("\n\n") + "\n\n" : children(node, ctx);
    }
    case "IMG":
      return inline(node, ctx) + "\n\n";
    case "IFRAME":
      return "";
    default: {
      const t = children(node, ctx);
      if (BLOCK.has(tag)) return t.trim() ? `${t.trim()}

` : "";
      return t;
    }
  }
}
function renderLi(li, ctx, marker) {
  const parts = [];
  let inlinePart = "";
  for (const child of Array.from(li.childNodes)) {
    if (child.nodeType === 1 && (child.tagName === "UL" || child.tagName === "OL")) {
      const t = block(child, ctx).trim();
      if (t) {
        parts.push(
          t.split("\n").map((l) => `  ${l}`).join("\n")
        );
      }
    } else if (child.nodeType === 1 && child.tagName === "P") {
      inlinePart += inlineChildren(child, ctx).trim() + "\n";
    } else {
      inlinePart += inline(child, ctx);
    }
  }
  const body = inlinePart.trim().replace(/\n/g, "\n  ");
  const first = `${marker}${body}`;
  return parts.length ? `${first}
${parts.join("\n")}` : first;
}
function renderTable(table, ctx) {
  const rows = Array.from(table.querySelectorAll("tr")).map(
    (tr) => Array.from(tr.querySelectorAll("th,td")).map(
      (cell) => inlineChildren(cell, ctx).replace(/\|/g, "\\|").replace(/\n+/g, " ").trim()
    )
  );
  if (!rows.length) return "";
  const width = Math.max(...rows.map((r) => r.length));
  const norm = rows.map((r) => {
    const out = r.slice();
    while (out.length < width) out.push("");
    return out;
  });
  const line = (cells) => `| ${cells.join(" | ")} |`;
  const sep = `| ${Array.from({ length: width }, () => "---").join(" | ")} |`;
  return `${line(norm[0])}
${sep}
${norm.slice(1).map(line).join("\n")}

`;
}
function join(out, piece) {
  if (!piece) return out;
  if (/^ +$/.test(piece)) {
    if (!out || /[\s]$/.test(out)) return out;
    return out + " ";
  }
  return out + piece;
}
function inlineChildren(node, ctx) {
  let out = "";
  for (const child of Array.from(node.childNodes)) out = join(out, inline(child, ctx));
  return out;
}
function children(node, ctx) {
  let out = "";
  for (const child of Array.from(node.childNodes)) {
    out = join(out, child.nodeType === 1 ? block(child, ctx) : inline(child, ctx));
  }
  return out;
}
function cleanupMarkdown(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inFence = false;
  let blankRun = 0;
  for (const raw of lines) {
    const line = raw;
    if (/^(\s*)(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) {
      out.push(line.replace(/[ \t]+$/, ""));
      blankRun = 0;
      continue;
    }
    if (!line.trim()) {
      blankRun++;
      if (blankRun > 1) continue;
      out.push("");
      continue;
    }
    blankRun = 0;
    out.push(line.replace(/[ \t]+$/, ""));
  }
  while (out.length && !out[out.length - 1].trim()) out.pop();
  return out.join("\n").trim();
}
function nodeToMarkdown(rootNode, baseUrl) {
  const ctx = { baseUrl, images: [] };
  const md = children(rootNode, ctx);
  return { markdown: cleanupMarkdown(md), images: ctx.images };
}

// plugins/web-clipper/src/extract.js
var SITE_RULES = {
  zhihu: {
    content: [".Post-RichTextContainer", ".RichContent-inner", ".RichText.ztext", ".RichContent"],
    title: [".Post-Title", ".QuestionHeader-title"],
    author: [".AuthorInfo-name", ".UserLink-link"]
  },
  wechat: {
    content: ["#js_content", ".rich_media_content"],
    title: ["#activity-name", ".rich_media_title"],
    author: ["#js_name", ".rich_media_meta_nickname"],
    published: ["#publish_time"]
  },
  csdn: {
    content: ["#content_views", ".blog-content-box .article_content", "article.baidu_pl"],
    title: [".title-article", "h1.title"],
    author: [".follow-nickName", ".profile-intro-name"],
    published: [".time"]
  },
  juejin: {
    content: [".article-content", "#articleContent", ".markdown-body"],
    title: [".article-title", "h1"],
    author: [".author-name", ".username"],
    published: [".time", ".date"]
  },
  v2ex: {
    content: ["div.topic_content", ".topic_content", "div.cell.item"],
    title: ["h1"]
  },
  tieba: {
    content: [".d_post_content_main", ".d_post_content"],
    title: [".core_title_txt", "h1"]
  },
  jianshu: {
    content: ["article", ".show-content", ".article"],
    title: ["h1", ".title"],
    author: [".author .name", ".nickname"]
  },
  cnblogs: {
    content: ["#cnblogs_post_body", ".postBody"],
    title: ["#cb_post_title_url", "h1"],
    author: ["#post_author", ".author"],
    published: ["#post-date"]
  },
  sspai: {
    content: [".article-content", ".content", "article"],
    title: ["h1", ".title"]
  },
  bilibili: {
    content: [".article-content", ".opus-module-content", ".read-article-holder"],
    title: ["h1", ".article-title"],
    author: [".up-name", ".author"]
  },
  douban: {
    content: ["#link-report", ".note-content", ".article"],
    title: ["h1", "span.title"]
  },
  github: {
    content: [".markdown-body", ".comment-body", "article"],
    title: ["h1", ".markdown-title"]
  },
  generic: { content: ["article", "main", "#content", ".post-content", ".entry-content"] }
};
function text(node) {
  return (node && node.textContent ? node.textContent : "").replace(/\s+/g, " ").trim();
}
function metaContent(document, names) {
  for (const n of names) {
    const el = document.querySelector(`meta[property="${n}"]`) || document.querySelector(`meta[name="${n}"]`);
    if (el) {
      const v = el.getAttribute("content");
      if (v) return v.trim();
    }
  }
  return "";
}
function fromJsonLd(document) {
  try {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const s of Array.from(scripts)) {
      const raw = s.textContent || "";
      const data = JSON.parse(raw);
      const list = Array.isArray(data) ? data : data["@graph"] ? data["@graph"] : [data];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        if (item.headline || item.name || item.datePublished) {
          return {
            title: item.headline || item.name || "",
            author: typeof item.author === "object" ? item.author.name || "" : item.author || "",
            published: item.datePublished || ""
          };
        }
      }
    }
  } catch (e) {
  }
  return {};
}
function cleanTitle(title, siteName) {
  let t = (title || "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const tails = [" - ", " | ", "_", " \u2014 "];
  for (const tail of tails) {
    const idx = t.lastIndexOf(tail);
    if (idx > 8) {
      const head = t.slice(0, idx).trim();
      const last = t.slice(idx + tail.length).trim();
      if (siteName && last.includes(siteName)) t = head;
      else if (last.length <= 20 && !last.includes("?")) t = head;
    }
  }
  return t || title || "";
}
function densestBlock(document) {
  let best = null;
  let bestScore = 0;
  const candidates = Array.from(document.querySelectorAll("div,article,section,main"));
  for (const el of candidates) {
    const ps = Array.from(el.querySelectorAll("p"));
    if (ps.length < 2) continue;
    const len = ps.reduce((n, p) => n + (p.textContent || "").length, 0);
    const links = el.querySelectorAll("a").length;
    const score = len - links * 8;
    if (score > bestScore && len > 200) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}
function extractFromHtml(html, url) {
  const site = detectSite(url);
  const rule = SITE_RULES[site] || SITE_RULES.generic;
  const document = parseDoc(html);
  const jsonLd = fromJsonLd(document);
  const siteName = metaContent(document, ["og:site_name", "twitter:site", "application-name"]) || (new URL(url).hostname || "").replace(/^www\./, "");
  let title = metaContent(document, ["og:title", "twitter:title"]) || jsonLd.title || text(document.querySelector("h1")) || text(document.querySelector("title"));
  let author = metaContent(document, ["author", "article:author", "og:article:author"]) || jsonLd.author || "";
  let published = metaContent(document, [
    "article:published_time",
    "og:article:published_time",
    "publishdate",
    "pubdate",
    "date"
  ]) || jsonLd.published || "";
  let contentNode = null;
  let bestLen = 0;
  for (const sel of rule.content || []) {
    for (const el of Array.from(document.querySelectorAll(sel))) {
      const len = (el.textContent || "").length;
      if (len > bestLen) {
        bestLen = len;
        contentNode = el;
      }
    }
  }
  if (contentNode && bestLen < 200) contentNode = null;
  let readability = null;
  if (!contentNode) {
    try {
      const cleanDoc = parseDoc(html);
      readability = new import_readability.Readability(cleanDoc, { charThreshold: 120 }).parse();
    } catch (e) {
      console.warn("[\u526A\u85CF] Readability \u5931\u8D25", e);
    }
    if (readability && readability.content) {
      const d2 = parseDoc(`<div id="__r">${readability.content}</div>`);
      contentNode = d2.querySelector("#__r");
      title = readability.title || title;
      author = author || readability.byline || "";
      published = published || readability.publishedTime || "";
    }
  }
  if (!contentNode) contentNode = densestBlock(document) || document.body;
  if (rule.title && (!title || title.length < 2)) {
    for (const sel of rule.title) {
      const t = text(document.querySelector(sel));
      if (t) {
        title = t;
        break;
      }
    }
  }
  if (rule.author && !author) {
    for (const sel of rule.author) {
      const t = text(document.querySelector(sel));
      if (t) {
        author = t;
        break;
      }
    }
  }
  if (rule.published && !published) {
    for (const sel of rule.published) {
      const t = text(document.querySelector(sel));
      if (t) {
        published = t;
        break;
      }
    }
  }
  const bodyHtml = contentNode.innerHTML || "";
  const { markdown, images } = nodeToMarkdown(contentNode, url);
  const textLen = markdown.replace(/[#>*`\-\[\]()\s]/g, "").length;
  return {
    site,
    url,
    title: cleanTitle(title, siteName) || "\u672A\u547D\u540D\u9875\u9762",
    author: (author || "").replace(/\s+/g, " ").trim(),
    published: (published || "").trim(),
    siteName,
    markdown,
    images,
    excerpt: metaContent(document, ["og:description", "description", "twitter:description"]),
    textLength: textLen,
    rawHtmlLength: bodyHtml.length
  };
}
function extractFromMarkdown(markdown, meta, url) {
  const md = cleanupMarkdown(markdown || "");
  const images = [];
  const re = /!\[([^\]]*)\]\(([^)\s]+)/g;
  let m;
  while (m = re.exec(md)) images.push({ url: m[2], alt: m[1] });
  return {
    site: detectSite(url),
    url,
    title: (meta.title || "").trim() || "\u672A\u547D\u540D\u9875\u9762",
    author: (meta.author || "").trim(),
    published: (meta.published || "").trim(),
    siteName: new URL(url).hostname.replace(/^www\./, ""),
    markdown: md,
    images,
    excerpt: "",
    textLength: md.length
  };
}
function tsToIso(ts) {
  const d = new Date((ts || 0) * 1e3);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}
function extractFromJson(api, url) {
  if (api.kind === "discourse") {
    const d = api.data;
    const posts = d.post_stream && d.post_stream.posts || [];
    const first = posts[0] || {};
    const { markdown, images } = first.cooked ? nodeToMarkdown(parseDoc(`<div id="__p">${first.cooked}</div>`).querySelector("#__p"), url) : { markdown: "", images: [] };
    const replies = posts.slice(1).map((p) => {
      const { markdown: body } = p.cooked ? nodeToMarkdown(parseDoc(`<div id="__p">${p.cooked}</div>`).querySelector("#__p"), url) : { markdown: "" };
      const who = p.username || p.name || "\u533F\u540D";
      const when = (p.created_at || "").slice(0, 10);
      return `### ${who} \xB7 ${when}

${body}`;
    });
    return {
      site: "discourse",
      url,
      title: d.title || "\u8BBA\u575B\u4E3B\u9898",
      author: first.username || "",
      published: (first.created_at || "").slice(0, 10),
      siteName: new URL(url).hostname,
      markdown: replies.length ? `${markdown}

## \u56DE\u590D\uFF08${replies.length}\uFF09

${replies.join("\n\n")}` : markdown,
      images,
      excerpt: "",
      textLength: markdown.length
    };
  }
  if (api.kind === "reddit") {
    const post = api.data[0].data.children[0].data;
    const comments = [];
    const walk = (listing, depth) => {
      for (const c of listing.data.children) {
        const cd = c.data;
        if (!cd || !cd.body) continue;
        comments.push(`${"  ".repeat(depth)}- **${cd.author}**\uFF1A${cd.body.replace(/\n/g, "\n  ")}`);
        if (cd.replies && cd.replies.data) walk(cd.replies, depth + 1);
      }
    };
    if (api.data[1] && api.data[1].data) walk(api.data[1], 0);
    return {
      site: "reddit",
      url,
      title: post.title || "Reddit \u5E16\u5B50",
      author: post.author || "",
      published: tsToIso(post.created_utc),
      siteName: `r/${post.subreddit}`,
      markdown: `${post.selftext || ""}

${comments.length ? `## \u8BC4\u8BBA\uFF08${comments.length}\uFF09

${comments.join("\n")}` : ""}`,
      images: [],
      excerpt: "",
      textLength: (post.selftext || "").length
    };
  }
  if (api.kind === "hn") {
    const d = api.data;
    const doc2 = parseDoc(`<div id="__t">${d.text || ""}</div>`);
    const { markdown, images } = nodeToMarkdown(doc2.querySelector("#__t"), url);
    return {
      site: "hn",
      url,
      title: d.title || "Hacker News",
      author: d.by || "",
      published: tsToIso(d.time),
      siteName: "Hacker News",
      markdown: `${markdown}

${d.url ? `\u539F\u6587\u94FE\u63A5\uFF1A${d.url}` : ""}`,
      images,
      excerpt: "",
      textLength: markdown.length
    };
  }
  throw new Error("\u672A\u77E5\u7684\u63A5\u53E3\u7C7B\u578B");
}

// plugins/web-clipper/src/ai.js
async function summarize(requestUrl2, settings, title, markdown) {
  var _a, _b, _c;
  const text2 = markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, "").slice(0, 6e3);
  const prompt = `\u8BF7\u9605\u8BFB\u4E0B\u9762\u8FD9\u7BC7\u6587\u7AE0\uFF0C\u53EA\u8F93\u51FA\u4E00\u4E2A JSON \u5BF9\u8C61\uFF0C\u4E0D\u8981\u52A0\u4EE3\u7801\u5757\u6807\u8BB0\uFF0C\u4E0D\u8981\u8F93\u51FA\u5176\u4ED6\u6587\u5B57\u3002
JSON \u7ED3\u6784\uFF1A{"summary":"\u4E0D\u8D85\u8FC780\u5B57\u7684\u4E2D\u6587\u6458\u8981","points":["3-5\u6761\u8981\u70B9\uFF0C\u6BCF\u6761\u4E0D\u8D85\u8FC725\u5B57"],"tags":["3-6\u4E2A\u4E2D\u6587\u6807\u7B7E\uFF0C\u4E0D\u5E26#"]}

\u6807\u9898\uFF1A${title}
\u6B63\u6587\uFF1A
${text2}`;
  let raw = "";
  if ((settings.aiProvider || "ollama") === "ollama") {
    const base = (settings.aiEndpoint || "http://10.204.0.169:11434").replace(/\/+$/, "");
    const res = await requestUrl2({
      url: `${base}/api/generate`,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: settings.aiModel || "qwen2.5:7b",
        prompt,
        stream: false,
        format: "json",
        options: { temperature: 0.1 }
      }),
      throw: false
    });
    if (res.status >= 400) throw new Error(`Ollama ${res.status}`);
    raw = (res.json || JSON.parse(res.text || "{}")).response || "";
  } else {
    const base = (settings.aiEndpoint || "https://api.openai.com/v1").replace(/\/+$/, "");
    const res = await requestUrl2({
      url: `${base}/chat/completions`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...settings.aiKey ? { Authorization: `Bearer ${settings.aiKey}` } : {}
      },
      body: JSON.stringify({
        model: settings.aiModel || "gpt-4o-mini",
        temperature: 0.1,
        messages: [
          { role: "system", content: "\u4F60\u662F\u8D44\u6599\u6574\u7406\u52A9\u624B\uFF0C\u53EA\u8F93\u51FA\u5408\u6CD5 JSON\u3002" },
          { role: "user", content: prompt }
        ]
      }),
      throw: false
    });
    if (res.status >= 400) throw new Error(`AI ${res.status}`);
    const data = res.json || JSON.parse(res.text || "{}");
    raw = ((_c = (_b = (_a = data.choices) == null ? void 0 : _a[0]) == null ? void 0 : _b.message) == null ? void 0 : _c.content) || "";
  }
  return parseJsonLoose(raw);
}
function parseJsonLoose(raw) {
  const s = String(raw || "").replace(/```json|```/g, "").trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(s.slice(start, end + 1));
    return {
      summary: String(obj.summary || "").trim(),
      points: Array.isArray(obj.points) ? obj.points.map(String).slice(0, 6) : [],
      tags: Array.isArray(obj.tags) ? obj.tags.map((t) => String(t).replace(/\s+/g, "")).slice(0, 6) : []
    };
  } catch (e) {
    return null;
  }
}

// plugins/web-clipper/src/main.js
var DEFAULT_TEMPLATE = `---
type: \u526A\u85CF
title: '{{title}}'
source: '{{source}}'
author: '{{author}}'
published: '{{published}}'
url: '{{url}}'
clipped: {{datetime}}
tags:
  - \u526A\u85CF
{{tags}}
---

# {{title}}

> \u6765\u6E90\uFF1A[{{source}}]({{url}}) \xB7 {{author}} \xB7 {{published}}

{{summary}}

{{content}}

## \u6211\u7684\u6279\u6CE8

`;
var DEFAULT_SETTINGS = {
  clipDir: "\u526A\u85CF",
  attachDir: "\u9644\u4EF6/\u526A\u85CF",
  templatePath: "\u6A21\u677F/\u7F51\u9875\u526A\u85CF.md",
  fileNamePattern: "{{title}}",
  downloadImages: true,
  maxImages: 40,
  useJina: true,
  jinaKey: "",
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
  skipExisting: true,
  appendSourceFooter: true,
  aiSummary: false,
  aiProvider: "ollama",
  aiEndpoint: "http://10.204.0.169:11434",
  aiModel: "qwen2.5:7b",
  aiKey: ""
};
var UrlModal = class extends import_obsidian.Modal {
  constructor(app, preset, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
    this.preset = preset || "";
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u526A\u85CF\u7F51\u9875" });
    const p = contentEl.createEl("p", {
      text: "\u652F\u6301\u6587\u7AE0\u3001\u535A\u5BA2\u3001\u77E5\u4E4E\u3001\u8BBA\u575B\uFF08Discourse/V2EX/Reddit\uFF09\u3001\u516C\u4F17\u53F7\u7B49\u3002"
    });
    p.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
    const input = contentEl.createEl("input", { type: "text" });
    input.value = this.preset;
    input.placeholder = "https://\u2026";
    input.style.cssText = "width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
    input.focus();
    input.select();
    const go = () => {
      const url = normalizeInputUrl(input.value);
      if (!url) return new import_obsidian.Notice("\u770B\u8D77\u6765\u4E0D\u662F\u4E00\u4E2A\u7F51\u5740");
      this.close();
      this.onSubmit(url);
    };
    input.addEventListener("keydown", (e) => e.key === "Enter" && go());
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u5F00\u59CB\u526A\u85CF", cls: "mod-cta" }).addEventListener("click", go);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var BatchModal = class extends import_obsidian.Modal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u6279\u91CF\u526A\u85CF" });
    const p = contentEl.createEl("p", {
      text: "\u4E00\u884C\u4E00\u4E2A\u7F51\u5740\uFF0C\u6309\u987A\u5E8F\u6293\u53D6\uFF0C\u5931\u8D25\u7684\u4F1A\u5217\u5728\u6700\u540E\u3002"
    });
    p.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
    const ta = contentEl.createEl("textarea");
    ta.placeholder = "https://a.com/post/1\nhttps://b.com/post/2";
    ta.style.cssText = "width:100%;height:180px;padding:8px;font-family:var(--font-monospace);border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:12px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u5F00\u59CB", cls: "mod-cta" }).addEventListener("click", () => {
      const urls = ta.value.split("\n").map((l) => normalizeInputUrl(l)).filter(Boolean);
      this.close();
      if (!urls.length) return new import_obsidian.Notice("\u6CA1\u6709\u8BC6\u522B\u5230\u6709\u6548\u7F51\u5740");
      this.onSubmit(urls);
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var WebClipperPlugin = class extends import_obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    this.running = false;
    this.addCommand({
      id: "clip-url",
      name: "\u526A\u85CF\u7F51\u9875\uFF08\u8F93\u5165\u7F51\u5740\uFF09",
      callback: async () => {
        const cb = await this.readClipboard();
        new UrlModal(this.app, normalizeInputUrl(cb) || "", (url) => this.clipOne(url)).open();
      }
    });
    this.addCommand({
      id: "clip-clipboard",
      name: "\u526A\u85CF\u526A\u8D34\u677F\u91CC\u7684\u94FE\u63A5",
      callback: async () => {
        const text2 = await this.readClipboard();
        const urls = String(text2 || "").split(/\s+/).map((t) => normalizeInputUrl(t)).filter(Boolean);
        if (!urls.length) return new import_obsidian.Notice("\u526A\u8D34\u677F\u91CC\u6CA1\u6709\u53EF\u8BC6\u522B\u7684\u7F51\u5740");
        this.clipQueue(urls);
      }
    });
    this.addCommand({
      id: "clip-batch",
      name: "\u6279\u91CF\u526A\u85CF\uFF08\u591A\u884C\u7F51\u5740\uFF09",
      callback: () => new BatchModal(this.app, (urls) => this.clipQueue(urls)).open()
    });
    this.addCommand({
      id: "clip-current-source",
      name: "\u91CD\u65B0\u526A\u85CF\u5F53\u524D\u7B14\u8BB0\u7684\u539F\u6587",
      callback: async () => {
        var _a;
        const file = this.app.workspace.getActiveFile();
        if (!file) return new import_obsidian.Notice("\u5148\u6253\u5F00\u4E00\u7BC7\u526A\u85CF\u7B14\u8BB0");
        const fm = (_a = this.app.metadataCache.getFileCache(file)) == null ? void 0 : _a.frontmatter;
        const url = fm && (fm.url || fm.source_url);
        if (!url) return new import_obsidian.Notice("\u8FD9\u7BC7\u7B14\u8BB0\u7684 frontmatter \u91CC\u6CA1\u6709 url");
        await this.clipOne(String(url), { overwritePath: file.path });
      }
    });
    this.addSettingTab(new ClipperSettingTab(this.app, this));
  }
  async readClipboard() {
    try {
      return await navigator.clipboard.readText();
    } catch (e) {
      return "";
    }
  }
  /* ------------------------- 队列 ------------------------- */
  async clipQueue(urls) {
    if (this.running) return new import_obsidian.Notice("\u5DF2\u7ECF\u5728\u526A\u85CF\u4E86\uFF0C\u7B49\u8FD9\u4E00\u6279\u8DD1\u5B8C");
    this.running = true;
    const ok = [];
    const failed = [];
    const notice = new import_obsidian.Notice("\u51C6\u5907\u526A\u85CF\u2026", 0);
    try {
      for (let i = 0; i < urls.length; i++) {
        notice.setMessage(`\u526A\u85CF\u4E2D ${i + 1}/${urls.length}
${urls[i]}`);
        try {
          const file = await this.clipOne(urls[i], { silent: true });
          if (file) ok.push(file.path);
          else ok.push(`\uFF08\u5DF2\u5B58\u5728\uFF09${urls[i]}`);
        } catch (e) {
          console.error("[\u526A\u85CF]", urls[i], e);
          failed.push(`${urls[i]} \u2014\u2014 ${e.message || e}`);
        }
      }
    } finally {
      notice.hide();
      this.running = false;
    }
    const lines = [`\u526A\u85CF\u5B8C\u6210\uFF1A\u6210\u529F ${ok.length} \u7BC7${failed.length ? `\uFF0C\u5931\u8D25 ${failed.length} \u7BC7` : ""}`];
    if (ok.length) lines.push(...ok.slice(0, 4));
    if (failed.length) lines.push("\u5931\u8D25\uFF1A", ...failed.slice(0, 4));
    new import_obsidian.Notice(lines.join("\n"), failed.length ? 8e3 : 4e3);
  }
  /* ------------------------- 单篇 ------------------------- */
  async clipOne(url, opts = {}) {
    const settings = this.settings;
    if (settings.skipExisting && !opts.overwritePath) {
      const existing = this.findExisting(url);
      if (existing) {
        new import_obsidian.Notice(`\u5DF2\u7ECF\u526A\u85CF\u8FC7\uFF1A${existing.path}`);
        return null;
      }
    }
    const notice = new import_obsidian.Notice(`\u6293\u53D6\u4E2D\u2026
${url}`, 0);
    let article;
    try {
      const res = await fetchPage(import_obsidian.requestUrl, url, settings);
      notice.setMessage("\u89E3\u6790\u6B63\u6587\u2026");
      if (res.kind === "html") {
        article = extractFromHtml(res.text, res.finalUrl || url);
      } else if (res.kind === "markdown") {
        article = extractFromMarkdown(res.text, res.meta || {}, url);
      } else {
        article = extractFromJson(res, url);
      }
      if (res.warning) new import_obsidian.Notice(`\u6CE8\u610F\uFF1A${res.warning}`);
      article.via = res.via;
    } catch (e) {
      notice.hide();
      throw e;
    }
    if (!article || article.textLength < 60) {
      notice.hide();
      throw new Error("\u6B63\u6587\u592A\u77ED\u6216\u6CA1\u89E3\u6790\u51FA\u6765\uFF08\u53EF\u80FD\u88AB\u53CD\u722C\u3001\u9700\u8981\u767B\u5F55\uFF0C\u6216\u9875\u9762\u9760 JS \u6E32\u67D3\uFF09");
    }
    const now = /* @__PURE__ */ new Date();
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const quote = (v) => String(v || "").replace(/'/g, "\u2019").replace(/\r?\n/g, " ");
    const ctx = {
      date: dateStr,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      datetime: `${dateStr} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      title: quote(article.title),
      source: quote(article.siteName || hostOf(url)),
      author: quote(article.author || ""),
      published: fmtDate(article.published),
      url,
      content: "",
      summary: "",
      tags: ""
    };
    const folder = (0, import_obsidian.normalizePath)(this.settings.clipDir || "");
    const base = safeName(renderVars(this.settings.fileNamePattern || "{{title}}", ctx));
    let path = await this.uniquePath(folder, base, opts.overwritePath);
    if (settings.downloadImages) {
      notice.setMessage("\u4E0B\u8F7D\u56FE\u7247\u2026");
      try {
        article.markdown = await this.localizeImages(article, base);
      } catch (e) {
        console.warn("[\u526A\u85CF] \u56FE\u7247\u4E0B\u8F7D\u5931\u8D25", e);
      }
    }
    let summaryBlock = "";
    if (settings.aiSummary && settings.aiEndpoint) {
      notice.setMessage("\u751F\u6210\u6458\u8981\u2026");
      try {
        const s = await summarize(import_obsidian.requestUrl, settings, article.title, article.markdown);
        if (s) {
          summaryBlock = buildSummary(s);
          ctx.tags = s.tags.map((t) => `  - ${t}`).join("\n");
        }
      } catch (e) {
        console.warn("[\u526A\u85CF] \u6458\u8981\u5931\u8D25", e);
        new import_obsidian.Notice("AI \u6458\u8981\u5931\u8D25\uFF0C\u5DF2\u8DF3\u8FC7\uFF08\u6B63\u6587\u7167\u5E38\u4FDD\u5B58\uFF09");
      }
    }
    if (!summaryBlock && article.excerpt) {
      summaryBlock = `> ${article.excerpt.replace(/\n+/g, " ").trim()}`;
    }
    ctx.summary = summaryBlock;
    ctx.content = article.markdown;
    if (!ctx.author) ctx.author = "\u672A\u77E5";
    if (!ctx.published) ctx.published = "";
    const template = await this.readTemplate();
    let body = renderVars(template, ctx);
    if (settings.appendSourceFooter && !template.includes("{{url}}")) {
      body += `
---
\u539F\u6587\uFF1A${url}
`;
    }
    notice.setMessage("\u5199\u5165\u7B14\u8BB0\u2026");
    await this.ensureFolder(folder);
    let file;
    if (opts.overwritePath) {
      file = this.app.vault.getAbstractFileByPath(opts.overwritePath);
      if (file && file.path) await this.app.vault.modify(file, body);
    }
    if (!file) file = await this.app.vault.create(path, body);
    notice.hide();
    new import_obsidian.Notice(`\u5DF2\u526A\u85CF\uFF1A${file.path}${article.via === "jina" ? "\uFF08\u7ECF Jina \u515C\u5E95\uFF09" : ""}`);
    if (!opts.silent) await this.app.workspace.getLeaf(false).openFile(file);
    return file;
  }
  async localizeImages(article, base) {
    const images = (article.images || []).filter((i) => /^https?:/.test(i.url));
    if (!images.length) return article.markdown;
    const dir = (0, import_obsidian.normalizePath)(this.settings.attachDir || "\u9644\u4EF6/\u526A\u85CF");
    await this.ensureFolder(dir);
    const map = /* @__PURE__ */ new Map();
    let n = 0;
    for (const img of images) {
      if (map.has(img.url)) continue;
      if (n >= (this.settings.maxImages || 40)) break;
      try {
        const res = await (0, import_obsidian.requestUrl)({
          url: img.url,
          headers: {
            "User-Agent": this.settings.userAgent,
            Referer: article.url,
            Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8"
          },
          throw: false
        });
        if (res.status >= 400) continue;
        const buf = res.arrayBuffer;
        if (!buf || buf.byteLength < 200 || buf.byteLength > 12 * 1024 * 1024) continue;
        n++;
        const ext = pickExt(res.headers, img.url);
        const p = (0, import_obsidian.normalizePath)(`${dir}/${safeName(base).slice(0, 40)}-${n}.${ext}`);
        if (!this.app.vault.getAbstractFileByPath(p)) {
          await this.app.vault.createBinary(p, buf);
        }
        map.set(img.url, p);
      } catch (e) {
      }
    }
    let md = article.markdown;
    for (const [from, to] of map) {
      md = md.split(`](${from})`).join(`](${to})`);
      md = md.split(`](${encodeURI(from)})`).join(`](${to})`);
    }
    if (map.size) new import_obsidian.Notice(`\u5DF2\u672C\u5730\u5316 ${map.size} \u5F20\u56FE\u7247 \u2192 ${dir}`);
    return md;
  }
  /* ------------------------- 辅助 ------------------------- */
  async readTemplate() {
    const p = (0, import_obsidian.normalizePath)(this.settings.templatePath || "");
    try {
      if (p && this.app.vault.getAbstractFileByPath(p)) {
        const c = await this.app.vault.adapter.read(p);
        if (c && c.trim()) return c;
      }
    } catch (e) {
    }
    return DEFAULT_TEMPLATE;
  }
  findExisting(url) {
    var _a;
    const files = this.app.vault.getMarkdownFiles();
    for (const f of files) {
      const fm = (_a = this.app.metadataCache.getFileCache(f)) == null ? void 0 : _a.frontmatter;
      if (!fm) continue;
      const u = fm.url || fm.source_url || fm.source;
      if (typeof u === "string" && u.replace(/\/$/, "") === url.replace(/\/$/, "")) return f;
    }
    return null;
  }
  async uniquePath(folder, base, overwrite) {
    if (overwrite) return overwrite;
    let p = (0, import_obsidian.normalizePath)(folder ? `${folder}/${base}.md` : `${base}.md`);
    if (!this.app.vault.getAbstractFileByPath(p)) return p;
    for (let i = 2; i < 200; i++) {
      p = (0, import_obsidian.normalizePath)(folder ? `${folder}/${base} ${i}.md` : `${base} ${i}.md`);
      if (!this.app.vault.getAbstractFileByPath(p)) return p;
    }
    return (0, import_obsidian.normalizePath)(folder ? `${folder}/${base} ${Date.now()}.md` : `${base} ${Date.now()}.md`);
  }
  async ensureFolder(folder) {
    if (!folder) return;
    const parts = folder.split("/").filter(Boolean);
    let cur = "";
    for (const p of parts) {
      cur = cur ? `${cur}/${p}` : p;
      if (!this.app.vault.getAbstractFileByPath(cur)) {
        try {
          await this.app.vault.createFolder(cur);
        } catch (e) {
        }
      }
    }
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
var pad = (n) => String(n).padStart(2, "0");
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (e) {
    return url;
  }
}
function fmtDate(s) {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d.getTime())) return String(s).slice(0, 10);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function safeName(s) {
  return String(s || "").replace(/[\\/:*?"<>|#^[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 90) || "\u672A\u547D\u540D\u526A\u85CF";
}
function renderVars(text2, ctx) {
  return String(text2).replace(
    /\{\{\s*([a-zA-Z]+)\s*\}\}/g,
    (raw, name) => {
      var _a;
      return Object.prototype.hasOwnProperty.call(ctx, name) ? String((_a = ctx[name]) != null ? _a : "") : raw;
    }
  );
}
function buildSummary(s) {
  const lines = [`> **\u6458\u8981**\uFF1A${s.summary}`];
  if (s.points && s.points.length) {
    lines.push(">");
    lines.push("> **\u8981\u70B9**");
    for (const p of s.points) lines.push(`> - ${p}`);
  }
  return lines.join("\n");
}
function pickExt(headers, url) {
  const ct = String(
    Object.keys(headers || {}).find((k) => k.toLowerCase() === "content-type") && headers[Object.keys(headers).find((k) => k.toLowerCase() === "content-type")] || ""
  ).toLowerCase();
  if (ct.includes("png")) return "png";
  if (ct.includes("jpeg") || ct.includes("jpg")) return "jpg";
  if (ct.includes("webp")) return "webp";
  if (ct.includes("gif")) return "gif";
  if (ct.includes("svg")) return "svg";
  if (ct.includes("avif")) return "avif";
  const m = String(url).match(/\.(png|jpg|jpeg|webp|gif|svg|avif)(?:[?#]|$)/i);
  return m ? m[1].toLowerCase().replace("jpeg", "jpg") : "png";
}
var ClipperSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;
    new import_obsidian.Setting(containerEl).setName("\u526A\u85CF\u76EE\u5F55").addText(
      (t) => t.setValue(s.clipDir).onChange(async (v) => {
        s.clipDir = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6587\u4EF6\u540D\u89C4\u5219").setDesc("\u53EF\u7528\u53D8\u91CF\uFF1A{{title}} {{date}} {{source}} {{author}}").addText(
      (t) => t.setValue(s.fileNamePattern).onChange(async (v) => {
        s.fileNamePattern = v.trim() || "{{title}}";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u526A\u85CF\u6A21\u677F").setDesc("\u9ED8\u8BA4\u590D\u7528\u300C\u6A21\u677F/\u7F51\u9875\u526A\u85CF.md\u300D\uFF0C\u53D8\u91CF\uFF1A{{title}} {{url}} {{source}} {{author}} {{published}} {{datetime}} {{summary}} {{content}} {{tags}}").addText(
      (t) => t.setValue(s.templatePath).onChange(async (v) => {
        s.templatePath = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u4E0B\u8F7D\u6B63\u6587\u56FE\u7247\u5230\u672C\u5730").setDesc("\u56FE\u7247\u5B58\u5230\u9644\u4EF6\u76EE\u5F55\uFF0C\u6B63\u6587\u94FE\u63A5\u81EA\u52A8\u6539\u6210\u672C\u5730\u8DEF\u5F84\uFF1B\u5931\u8D25\u7684\u4FDD\u7559\u539F\u94FE\u63A5\u3002").addToggle(
      (t) => t.setValue(s.downloadImages).onChange(async (v) => {
        s.downloadImages = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u9644\u4EF6\u76EE\u5F55").addText(
      (t) => t.setValue(s.attachDir).onChange(async (v) => {
        s.attachDir = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6700\u591A\u4E0B\u8F7D\u591A\u5C11\u5F20\u56FE").addText(
      (t) => t.setValue(String(s.maxImages)).onChange(async (v) => {
        s.maxImages = Math.max(0, parseInt(v, 10) || 0);
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u91CD\u590D\u94FE\u63A5\u8DF3\u8FC7").setDesc("\u6309 frontmatter \u91CC\u7684 url \u5224\u65AD\uFF0C\u5DF2\u526A\u85CF\u8FC7\u7684\u4E0D\u518D\u91CD\u590D\u5165\u5E93\u3002").addToggle(
      (t) => t.setValue(s.skipExisting).onChange(async (v) => {
        s.skipExisting = v;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "\u6293\u53D6\u7B56\u7565" });
    new import_obsidian.Setting(containerEl).setName("Jina Reader \u515C\u5E95").setDesc("\u76F4\u8FDE\u88AB\u53CD\u722C\uFF08403/\u9A8C\u8BC1\u7801/\u767B\u5F55\u5899\uFF09\u65F6\uFF0C\u6539\u7528 r.jina.ai \u8F6C Markdown\u3002\u56FD\u5185\u7F51\u7EDC\u53EF\u80FD\u9700\u8981\u4EE3\u7406\uFF0C\u5931\u8D25\u4F1A\u81EA\u52A8\u8DF3\u8FC7\u3002").addToggle(
      (t) => t.setValue(s.useJina).onChange(async (v) => {
        s.useJina = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Jina API Key\uFF08\u53EF\u9009\uFF09").setDesc("\u4E0D\u586B\u4E5F\u80FD\u7528\uFF0C\u514D\u8D39\u989D\u5EA6\u6709\u9650\u901F\u3002").addText((t) => {
      t.inputEl.type = "password";
      t.setValue(s.jinaKey).onChange(async (v) => {
        s.jinaKey = v.trim();
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian.Setting(containerEl).setName("User-Agent").setDesc("\u90E8\u5206\u7AD9\u70B9\uFF08\u516C\u4F17\u53F7\u3001\u8D34\u5427\uFF09\u6309 UA \u51B3\u5B9A\u662F\u5426\u7ED9\u6B63\u6587\u3002").addTextArea((t) => {
      t.setValue(s.userAgent).onChange(async (v) => {
        s.userAgent = v.trim();
        await this.plugin.saveSettings();
      });
      t.inputEl.style.height = "60px";
    });
    containerEl.createEl("h3", { text: "AI \u6458\u8981\uFF08\u53EF\u9009\uFF09" });
    new import_obsidian.Setting(containerEl).setName("\u526A\u85CF\u65F6\u751F\u6210\u6458\u8981\u4E0E\u6807\u7B7E").addToggle(
      (t) => t.setValue(s.aiSummary).onChange(async (v) => {
        s.aiSummary = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u63A5\u53E3\u7C7B\u578B").addDropdown(
      (d) => d.addOption("ollama", "Ollama").addOption("openai", "OpenAI \u517C\u5BB9").setValue(s.aiProvider).onChange(async (v) => {
        s.aiProvider = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u63A5\u53E3\u5730\u5740").addText(
      (t) => t.setValue(s.aiEndpoint).onChange(async (v) => {
        s.aiEndpoint = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6A21\u578B\u540D").addText(
      (t) => t.setValue(s.aiModel).onChange(async (v) => {
        s.aiModel = v.trim();
        await this.plugin.saveSettings();
      })
    );
    if (s.aiProvider === "openai") {
      new import_obsidian.Setting(containerEl).setName("API Key").addText((t) => {
        t.inputEl.type = "password";
        t.setValue(s.aiKey).onChange(async (v) => {
          s.aiKey = v.trim();
          await this.plugin.saveSettings();
        });
      });
    }
    const tips = containerEl.createEl("p", {
      text: "\u5C0F\u63D0\u793A\uFF1A\u77E5\u4E4E\u56DE\u7B54\u9875\u7ECF\u5E38\u8981\u6C42\u767B\u5F55\uFF0C\u76F4\u8FDE\u4F1A 403\u3002\u53EF\u6253\u5F00 Jina \u515C\u5E95\uFF0C\u6216\u5728\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u540E\u590D\u5236\u6B63\u6587\u53E6\u884C\u6574\u7406\u3002"
    });
    tips.style.cssText = "color:var(--text-muted);font-size:12px;margin-top:16px;";
  }
};
module.exports = module.exports.default || module.exports;
