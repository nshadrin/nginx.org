<?xml version="1.0" encoding="utf-8"?>
<!--
  Copyright (C) Nginx, Inc.
  -->

<!--
  .. HTML pieces for home/index.html, which is plain HTML, not XML.
  .. With xml/index.xml: the latest news as <li> items for @NEWS@.
  .. An event with tag="security" or tag="blog" gets a label.
  .. An event with url="..." links its first paragraph to that address.
  .. With xml/banner.xml: the banner text for @BANNER@.
  -->

<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">

<xsl:output method="html" indent="no" encoding="utf-8"/>

<xsl:strip-space elements="*"/>

<xsl:param name="ORIGIN"/>
<xsl:param select="8" name="COUNT"/>

<xsl:variable select="'/index.html'" name="LINK"/>

<xsl:include href="dirname.xslt"/>
<xsl:include href="link.xslt"/>
<xsl:include href="content.xslt"/>


<xsl:template match="/news"> <xsl:apply-templates select="event[position() &lt;= $COUNT]"/> </xsl:template>

<xsl:template match="event">
    <li>
    <time datetime="{@date}"> <xsl:value-of select="@date"/> </time>
    <div>
    <p>
    <xsl:if test="@tag = 'security'"> <span class="tag">Security</span> </xsl:if>
    <xsl:if test="@tag = 'blog'"> <span class="tag tag-blog">Blog</span> </xsl:if>
    <xsl:choose><xsl:when test="@url">
        <a href="{@url}"> <xsl:apply-templates select="para[1]/node()"/> </a>
    </xsl:when><xsl:otherwise>
        <xsl:apply-templates select="para[1]/node()"/>
    </xsl:otherwise></xsl:choose>
    </p>
    <xsl:apply-templates select="para[position() &gt; 1]"/>
    </div>
    </li>
</xsl:template>

<xsl:template match="/banner"> <xsl:apply-templates/> </xsl:template>

</xsl:stylesheet>
